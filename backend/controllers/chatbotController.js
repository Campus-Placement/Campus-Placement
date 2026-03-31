import { processMessage } from '../services/chatbotService.js';
import User from '../models/userModel.js';
import Profile from '../models/profileModel.js';
import Job from '../models/jobModel.js';
import Application from '../models/applicationModel.js';
import News from '../models/newsModel.js'; // Added News model just in case

export const handleChatMessage = async (req, res) => {
  try {
    const { message, conversationHistory, uiContext, image } = req.body;

    if (!message?.trim() && !image) {
      return res.status(400).json({ message: 'Message or image is required' });
    }

    const response = await processMessage({
      userId: req.user ? req.user._id : null,
      userName: req.user ? req.user.name : 'Guest',
      role: req.user ? req.user.role : 'guest', // <-- THIS IS THE CRUCIAL LINE!
      message: message?.trim() || "Can you explain what is in this screenshot?",
      conversationHistory: conversationHistory || [],
      uiContext: uiContext || {},
      image: image || null
    });

    res.json(response);
  } catch (error) {
    console.error('Chatbot Error:', error.message || error);
    res.status(500).json({
      message: 'Sorry, I encountered an error processing that. Please try again.',
      error: error.message,
    });
  }
};


export const executeAdminMutation = async (req, res) => {
  try {
    // 1. Double verify they are an admin
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized: Admin access required' });
    }

    const { operation, collectionName, filter, updateData } = req.body;
    const models = { User, Profile, Job, Application, News };
    const Model = models[collectionName];

    if (!Model) {
      return res.status(400).json({ message: `Invalid collection: ${collectionName}` });
    }

    // 2. Extra Security: Hardcode protect against modifying other admins
    if (collectionName === 'User' && filter) filter.role = 'student';

    // 3. SMART FILTER RESOLUTION for Relational Data (The Magic Step!)
    if (collectionName === 'Application') {
      // Resolve Student Name or Roll Number into an applicant ObjectId
      if (filter.studentName || filter.rollNumber) {
        const userQuery = { role: 'student' };
        if (filter.studentName) userQuery.name = new RegExp(filter.studentName, 'i'); // Case insensitive
        if (filter.rollNumber) userQuery.rollNumber = filter.rollNumber;
        
        const user = await User.findOne(userQuery);
        if (!user) return res.status(404).json({ message: 'Could not find a student matching that name or roll number.' });
        
        filter.applicant = user._id; // Swap the friendly name for the real ID
        delete filter.studentName;
        delete filter.rollNumber;
      }
      
      // Resolve Job Title or Company Name into a job ObjectId
      if (filter.jobTitle || filter.companyName) {
        const jobQuery = {};
        if (filter.jobTitle) jobQuery.title = new RegExp(filter.jobTitle, 'i');
        if (filter.companyName) jobQuery.companyName = new RegExp(filter.companyName, 'i');
        
        const job = await Job.findOne(jobQuery);
        if (!job) return res.status(404).json({ message: 'Could not find a job matching that title or company.' });
        
        filter.job = job._id; // Swap the friendly name for the real ID
        delete filter.jobTitle;
        delete filter.companyName;
      }
    } else if (collectionName === 'Profile') {
      // Resolve Profile searches by student name or roll number
      if (filter.studentName || filter.rollNumber) {
        const userQuery = { role: 'student' };
        if (filter.studentName) userQuery.name = new RegExp(filter.studentName, 'i');
        if (filter.rollNumber) userQuery.rollNumber = filter.rollNumber;
        
        const user = await User.findOne(userQuery);
        if (!user) return res.status(404).json({ message: 'Could not find a student matching that name or roll number.' });
        
        filter.user = user._id;
        delete filter.studentName;
        delete filter.rollNumber;
      }
    }

    // 4. Strict Execution: ONLY allow updates
    if (operation !== 'update') {
      return res.status(403).json({ message: `Forbidden operation: ${operation}. The AI is restricted to updates only.` });
    }

    // Execute the update
    const result = await Model.updateMany(filter, { $set: updateData }); 

    res.json({ success: true, message: `Successfully updated records`, result });
  } catch (error) {
    console.error('Admin Mutation Error:', error);
    res.status(500).json({ message: 'Database operation failed', error: error.message });
  }
};