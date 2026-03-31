import 'dotenv/config';
import Groq from "groq-sdk";
import Profile from '../models/profileModel.js';
import Job from '../models/jobModel.js';
import Application from '../models/applicationModel.js';
import User from '../models/userModel.js'; // NEW
import Notification from '../models/notificationModel.js'; // NEW

// ==================== INTENT DETECTION ====================

const INTENTS = {
  JOB_ELIGIBILITY: {
    keywords: ['eligible', 'eligibility', 'qualify', 'can i apply', 'am i eligible', 'cgpa requirement', 'branch requirement'],
  },
  APPLICATION_STATUS: {
    keywords: ['status', 'application status', 'tracking', 'where is my', 'selected', 'rejected', 'under review', 'interview scheduled', 'how many applied'],
  },
  JOB_SEARCH: {
    keywords: ['jobs', 'openings', 'opportunities', 'companies', 'hiring', 'vacancies', 'positions', 'available jobs', 'listings', 'show jobs'],
  },
  DEADLINES: {
    keywords: ['deadline', 'last date', 'due date', 'closing', 'expiring', 'when is the last'],
  },
  RESUME_TIPS: {
    keywords: ['resume', 'cv', 'cover letter', 'resume tips', 'improve resume', 'format resume'],
  },
  SKILL_RECOMMENDATIONS: {
    keywords: ['skills', 'learn', 'improve skills', 'courses', 'recommend skills', 'upskill', 'skill gap', 'what should i learn'],
  },
  PLACEMENT_READINESS: {
    keywords: ['readiness', 'ready', 'placement score', 'how prepared', 'chances', 'assessment', 'evaluate me', 'readiness score'],
  },
  INTERVIEW_PREP: {
    keywords: ['interview', 'prepare for interview', 'interview questions', 'hr round', 'technical round', 'interview tips', 'mock interview'],
  },
  PROFILE_INFO: {
    keywords: ['my profile', 'my cgpa', 'my skills', 'my details', 'my branch', 'my backlogs', 'my info', 'my data', 'who am i'],
  },
  UPDATE_PROFILE: {
    keywords: ['update my', 'change my', 'set my', 'edit my', 'add to my skills', 'update cgpa', 'update semester', 'update achievements'],
  },
};

function detectIntents(message) {
  const lower = message.toLowerCase();
  const detected = [];

  for (const [intentName, intent] of Object.entries(INTENTS)) {
    for (const keyword of intent.keywords) {
      if (lower.includes(keyword)) {
        detected.push(intentName);
        break;
      }
    }
  }

  return detected.length > 0 ? detected : ['GENERAL'];
}

// ==================== DATA FETCHING ====================
async function fetchContextData(userId, intents) {
  const context = {};

  // 1. Always fetch basic User Account details (excluding password)
  const userAccount = await User.findById(userId).select('-password').lean();
  if (userAccount) context.account = userAccount;

  // 2. Fetch the FULL dynamic Profile using .lean()
  const profile = await Profile.findOne({ user: userId }).lean();
  if (profile) context.profile = profile;

  // 3. Fetch applications dynamically
  if (intents.includes('PROFILE_INFO') || intents.includes('APPLICATION_STATUS') || intents.includes('PLACEMENT_READINESS')) {
    const applications = await Application.find({ applicant: userId })
      .populate('job', 'title companyName skills required')
      .lean();
    if (applications.length > 0) context.applications = applications;
  }

  // 4. Fetch recent Notifications dynamically
  if (intents.includes('PROFILE_INFO')) {
    const notifications = await Notification.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    if (notifications.length > 0) context.notifications = notifications;
  }

  // 5. Fetch Jobs if needed
  const needsJobs = ['JOB_ELIGIBILITY', 'JOB_SEARCH', 'DEADLINES', 'SKILL_RECOMMENDATIONS', 'PLACEMENT_READINESS'];
  if (intents.some((i) => needsJobs.includes(i))) {
    const jobs = await Job.find({}).select('title companyName skills salary location deadline minCGPA eligibleBranches').lean();
    context.availableJobs = jobs;
  }

  return context;
}

// ==================== GROQ AI RESPONSE (DUAL-MODEL ROUTER) ====================

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// NEW: Added 'role' parameter
async function generateAIResponse(userId, userName, role, message, conversationHistory, context, intents, uiContext, image) {
  
  if (image) {
    const visionPrompt = `You are Wave AI, an assistant helping user ${userName} navigate their portal.
The user has attached a screenshot of what they are currently seeing on the path: "${uiContext?.currentRoute || 'Unknown'}".
Carefully analyze the UI in the screenshot to answer their question: "${message}"`;

    const visionMessages = [{ role: "user", content: [{ type: "text", text: visionPrompt }, { type: "image_url", image_url: { url: image } }] }];
    const visionCompletion = await groq.chat.completions.create({ model: "meta-llama/llama-4-scout-17b-16e-instruct", messages: visionMessages, temperature: 0.4, max_tokens: 1024 });
    return visionCompletion.choices[0]?.message?.content || "";
  }

  let systemPrompt = "";
  let tools = [];

  // ------------------------------------------------------------------
  // ADMIN MODE PROMPT & TOOLS
  // ------------------------------------------------------------------
  if (role === 'admin') {
    systemPrompt = `You are Wave AI, the advanced Admin Assistant for the Campus Placement Portal.
You help admins manage placements, analyze data, and assist students.

If the admin asks a question about data, use the 'fetch_analytics' tool to query the database directly. 
If the admin asks to UPDATE existing records, use the 'admin_mutate_database' tool.

Available MongoDB Collections & Fields:
- "User" (Fields: name, email, rollNumber, isVerified. NOTE: You cannot view or edit other admins.)
- "Profile" (Fields: user, branch. STRICT RULE: You are ONLY allowed to update 'user' and 'branch' here. Do not update cgpa, skills, etc.)
- "Job" (Fields: title, companyName, description, skills, location, minCGPA, eligibleBranches, salary, deadline.)
- "News" (Fields: title, content, author.)
- "Application" (Fields: status. STRICT RULE: You are ONLY allowed to update 'status'. You can use 'token', 'applicant', or 'job' to FIND the record, but NEVER update them.)

CRITICAL RULES:
1. NEVER disclose or modify information about other admins.
2. Do not run secondary queries to find names. Use the auto-populated data provided.
3. STRICT LIMITATION: You are ONLY authorized to UPDATE existing records. You CANNOT create or delete.
4. APPLICATION STATUS RULE: If updating an Application's status, you MUST map the admin's request to one of these exact lowercase strings: 'submitted', 'under_review', 'interview_scheduled', 'selected', 'rejected'.`;

    // Analytics Tool (Read)
    tools.push({
      type: "function",
      function: {
        name: "fetch_analytics",
        description: "Query the MongoDB database to get analytics and real-time data.",
        parameters: {
          type: "object",
          properties: {
            collectionName: { type: "string", enum: ["User", "Profile", "Job", "Application"] },
            filter: { type: "object", description: "A valid MongoDB query filter object (e.g. {\"status\": \"selected\"})" },
            operation: { type: "string", enum: ["count", "find"] }
          },
          required: ["collectionName", "filter", "operation"]
        }
      }
    });

    // Mutation Tool (Update ONLY)
    // Mutation Tool (Update ONLY)
    tools.push({
      type: "function",
      function: {
        name: "admin_mutate_database",
        description: "Used to UPDATE existing records in the database. Use this for updating job postings, student details, or application statuses.",
        parameters: {
          type: "object",
          properties: {
            operation: { type: "string", enum: ["update"] },
            collectionName: { type: "string", enum: ["Job", "User", "Profile", "News", "Application"] }, 
            filter: { 
              type: "object", 
              description: "Filter to find the record. For Applications, you can use friendly keys: {'token': '...'} OR {'studentName': '...', 'jobTitle': '...', 'companyName': '...', 'rollNumber': '...'}. For Users/Profiles, use {'name': '...'} or {'rollNumber': '...'}. For Jobs, use {'title': '...', 'companyName': '...'}." 
            },
            updateData: { type: "object", description: "The exact fields and values to update (e.g., {'status': 'selected'})." }
          },
          required: ["operation", "collectionName", "filter", "updateData"]
        }
      }
    });
  }

  const messages = [{ role: "system", content: systemPrompt }];
  
  for (const turn of conversationHistory.slice(-10)) {
    if (!turn.content.includes("data:image")) messages.push({ role: turn.role === 'user' ? 'user' : 'assistant', content: turn.content });
  }
  messages.push({ role: 'user', content: message });

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: messages,
    temperature: 0.2,
    tools: tools.length > 0 ? tools : undefined,
    tool_choice: tools.length > 0 ? "auto" : "none",
    max_tokens: 1024, 
  });

  const responseMessage = completion.choices[0]?.message;

  // ------------------------------------------------------------------
  // INTERCEPT TOOL CALLS (Analytics & Profile Updates)
  // ------------------------------------------------------------------
  if (responseMessage.tool_calls) {
    const toolCall = responseMessage.tool_calls[0];
    
    // 1. Admin Analytics Tool Execution
    if (toolCall.function.name === "fetch_analytics" && role === 'admin') {
      const { collectionName, filter, operation } = JSON.parse(toolCall.function.arguments);
      const models = { User, Profile, Job, Application };
      const Model = models[collectionName];

      try {
        // SECURITY OVERRIDE: Forcefully prevent querying other admins
        if (collectionName === 'User') {
          filter.role = 'student'; 
        }

        let resultData;
        if (operation === 'count') {
          resultData = { totalCount: await Model.countDocuments(filter) };
        } else {
          // INTELLIGENT FETCHING: Auto-join relational data based on collection
          let query = Model.find(filter).limit(10); // Limit 10 to protect token usage
          
          if (collectionName === 'Profile') {
            // Auto-fetch the student's name, email, and roll number from the User table
            query = query.populate('user', 'name email rollNumber');
          } else if (collectionName === 'Application') {
            // Auto-fetch the student details AND the job details simultaneously
            query = query.populate('applicant', 'name email rollNumber')
                         .populate('job', 'title companyName salary');
          }
          
          resultData = await query.lean(); 
        }

        // Send the complete, joined database result BACK to Groq
        messages.push(responseMessage); 
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          name: toolCall.function.name,
          content: JSON.stringify(resultData)
        });

        const finalCompletion = await groq.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          messages: messages,
          temperature: 0.2,
          max_tokens: 1024,
        });

        return finalCompletion.choices[0]?.message?.content || "Data fetched successfully.";
      } catch (error) {
        return `I tried to fetch that data, but encountered a database error: ${error.message}`;
      }
    }

    // 2. Admin Mutate (Update) Tool Execution
    if (toolCall.function.name === "admin_mutate_database" && role === 'admin') {
      const args = JSON.parse(toolCall.function.arguments);
      const models = { User, Profile, Job, Application }; 
      const Model = models[args.collectionName];

      if (!Model) return "Error: Could not find that database collection.";

      let queryFilter = { ...args.filter };

      // SMART FILTER: Translate friendly names to IDs so we can fetch the old record
      if (args.collectionName === 'Application') {
        if (queryFilter.studentName || queryFilter.rollNumber) {
          const uq = { role: 'student' };
          if (queryFilter.studentName) uq.name = new RegExp(queryFilter.studentName, 'i');
          if (queryFilter.rollNumber) uq.rollNumber = queryFilter.rollNumber;
          const u = await User.findOne(uq);
          if (u) queryFilter.applicant = u._id;
          delete queryFilter.studentName; delete queryFilter.rollNumber;
        }
        if (queryFilter.jobTitle || queryFilter.companyName) {
          const jq = {};
          if (queryFilter.jobTitle) jq.title = new RegExp(queryFilter.jobTitle, 'i');
          if (queryFilter.companyName) jq.companyName = new RegExp(queryFilter.companyName, 'i');
          const j = await Job.findOne(jq);
          if (j) queryFilter.job = j._id;
          delete queryFilter.jobTitle; delete queryFilter.companyName;
        }
      } else if (args.collectionName === 'Profile') {
        if (queryFilter.studentName || queryFilter.rollNumber || queryFilter.name) {
          const uq = { role: 'student' };
          if (queryFilter.studentName || queryFilter.name) uq.name = new RegExp(queryFilter.studentName || queryFilter.name, 'i');
          if (queryFilter.rollNumber) uq.rollNumber = queryFilter.rollNumber;
          const u = await User.findOne(uq);
          if (u) queryFilter.user = u._id;
          delete queryFilter.studentName; delete queryFilter.rollNumber; delete queryFilter.name;
        }
      } else if (args.collectionName === 'User') {
        if (queryFilter.name) queryFilter.name = new RegExp(queryFilter.name, 'i');
        queryFilter.role = 'student'; // Security override
      }

      // FETCH THE EXISTING RECORD (To get the old values and identifiers)
      let query = Model.findOne(queryFilter);
      if (args.collectionName === 'Application') query = query.populate('applicant', 'name rollNumber').populate('job', 'title companyName');
      if (args.collectionName === 'Profile') query = query.populate('user', 'name rollNumber');
      const existingRecord = await query.lean();

      if (!existingRecord) {
        return `I couldn't find a matching record. Please check the name or ID.`;
      }

      // BUILD IDENTIFIER (Who are we updating?)
      let identifier = [];
      if (args.collectionName === 'User') {
        if (existingRecord.name) identifier.push(`**Name**: ${existingRecord.name}`);
        if (existingRecord.rollNumber) identifier.push(`**Roll No**: ${existingRecord.rollNumber}`);
      } else if (args.collectionName === 'Profile') {
        if (existingRecord.user?.name) identifier.push(`**Name**: ${existingRecord.user.name}`);
        if (existingRecord.user?.rollNumber) identifier.push(`**Roll No**: ${existingRecord.user.rollNumber}`);
      } else if (args.collectionName === 'Application') {
        if (existingRecord.applicant?.name) identifier.push(`**Student**: ${existingRecord.applicant.name}`);
        if (existingRecord.job?.companyName) identifier.push(`**Company**: ${existingRecord.job.companyName}`);
      } else if (args.collectionName === 'Job') {
        if (existingRecord.title) identifier.push(`**Title**: ${existingRecord.title}`);
        if (existingRecord.companyName) identifier.push(`**Company**: ${existingRecord.companyName}`);
      }
      const idString = identifier.length > 0 ? identifier.join(' | ') : `**ID**: ${existingRecord._id}`;

      // FORMAT CHANGES: Old Value ➔ New Value
      const changes = Object.entries(args.updateData).map(([key, newVal]) => {
        let oldVal = existingRecord[key];
        if (oldVal === undefined || oldVal === null || oldVal === '') oldVal = '*(empty)*';
        else if (Array.isArray(oldVal)) oldVal = `[${oldVal.join(', ')}]`;
        
        let displayNewVal = newVal;
        if (Array.isArray(newVal)) displayNewVal = `[${newVal.join(', ')}]`;

        return `- **${key}**: ${oldVal} ➔ ${displayNewVal}`;
      }).join('\n');

      return {
        isAction: true,
        actionType: 'CONFIRM_ADMIN_MUTATION',
        mutationData: args,
        reply: `🚨 **ADMIN ACTION REQUIRED** 🚨\n\nUpdating **${args.collectionName}** record for:\n${idString}\n\n**Changes:**\n${changes}\n\nConfirm update?`
      };
    }

    // 3. Student Profile Update Tool Execution
    if (toolCall.function.name === "update_profile") {
      const args = JSON.parse(toolCall.function.arguments);
      const allowedFields = ['year', 'semester', 'cgpa', 'backlogs', 'skills', 'achievements', 'internshipDetails', 'sectorInterest'];
      const updateData = {};
      
      for (const field of allowedFields) {
        if (args[field] !== undefined) updateData[field] = args[field];
      }

      if (Object.keys(updateData).length > 0) {
        // FORMAT CHANGES: Old Value ➔ New Value (Using context.profile)
        const changes = Object.entries(updateData).map(([key, newVal]) => {
          let oldVal = context.profile && context.profile[key];
          if (oldVal === undefined || oldVal === null || oldVal === '') oldVal = '*(empty)*';
          else if (Array.isArray(oldVal)) oldVal = `[${oldVal.join(', ')}]`;
          
          let displayNewVal = newVal;
          if (Array.isArray(newVal)) displayNewVal = `[${newVal.join(', ')}]`;

          return `- **${key}**: ${oldVal} ➔ ${displayNewVal}`;
        }).join('\n');

        return {
          isAction: true,
          actionType: 'CONFIRM_PROFILE_UPDATE',
          updateData: updateData,
          reply: `Please confirm you want to update your profile:\n\n**Changes:**\n${changes}`
        };
      }
    }

    // 3. Student Profile Update Tool Execution
    if (toolCall.function.name === "update_profile") {
      const args = JSON.parse(toolCall.function.arguments);
      const allowedFields = ['year', 'semester', 'cgpa', 'backlogs', 'skills', 'achievements', 'internshipDetails', 'sectorInterest'];
      const updateData = {};
      
      for (const field of allowedFields) {
        if (args[field] !== undefined) updateData[field] = args[field];
      }

      if (Object.keys(updateData).length > 0) {
        return {
          isAction: true,
          actionType: 'CONFIRM_PROFILE_UPDATE',
          updateData: updateData,
          reply: `I can help with that. Please confirm you want to update the following fields:\n${Object.keys(updateData).map(k => `- **${k}**: ${JSON.stringify(updateData[k])}`).join('\n')}`
        };
      }
    }
  }

  return responseMessage.content || `Here are your details:\n${context.profile ? JSON.stringify(context.profile, null, 2) : 'No profile data found.'}`;
}

// ==================== MAIN EXPORT ====================

// NEW: Accept 'role' parameter
export async function processMessage({ userId, userName, role, message, conversationHistory, uiContext, image }) {
  const intents = detectIntents(message);
  
  // Only fetch massive context payload if it is a student
  const context = (userId && role === 'student') ? await fetchContextData(userId, intents) : {};
  
  // Pass role down to AI Generator
  const aiResponse = await generateAIResponse(userId, userName, role, message, conversationHistory, context, intents, uiContext, image);

  if (typeof aiResponse === 'object' && aiResponse.isAction) {
    return { reply: aiResponse.reply, action: aiResponse, intents, timestamp: new Date().toISOString() };
  }

  return { reply: aiResponse, intents, timestamp: new Date().toISOString() };
}