import Job from '../models/jobModel.js';
import Application from '../models/applicationModel.js';
import User from '../models/userModel.js';
import Profile from '../models/profileModel.js';
import Notification from '../models/notificationModel.js';
import sendEmail from '../utils/sendEmail.js';
import sendSMS from '../utils/sendSMS.js';

// ==================== JOB MANAGEMENT ====================

// @desc    Create a new job
// @route   POST /api/admin/jobs
const createJob = async (req, res) => {
  try {
    const { title, companyName, description, skills, salary, location, deadline, driveDate, minCGPA, eligibleBranches, prepFull, prepMedium, prepQuick } = req.body;

    const job = await Job.create({
      title,
      companyName,
      description,
      skills,
      salary,
      location,
      deadline,
      driveDate,
      minCGPA,
      eligibleBranches,
      prepFull: prepFull || {},
      prepMedium: prepMedium || {},
      prepQuick: prepQuick || {},
      createdBy: req.user._id,
    });

    // 1. Send the success response IMMEDIATELY so the Admin UI doesn't freeze
    res.status(201).json(job);

    // 2. BACKGROUND TASK: Send emails and SMS to all students
    try {
      // Fetch all active students
      const students = await User.find({ role: 'student', isActive: true });
      
      const subject = `New Job Opportunity: ${title} at ${companyName}`;
      const smsBody = `WAVE 3.0 Alert: A new job for ${title} at ${companyName} has just been posted! Log in to your portal to check eligibility and apply.`;

      // Loop through students to send notifications
      for (const student of students) {
        // Email HTML
        const html = `
          <div style="font-family: Arial, sans-serif; color: #333;">
            <h2 style="color: #0284c7;">WAVE 3.0 Campus Placement</h2>
            <p>Hi <strong>${student.name}</strong>,</p>
            <p>A new job opportunity has just been posted on the portal!</p>
            <p><strong>Company:</strong> ${companyName}</p>
            <p><strong>Role:</strong> ${title}</p>
            <p><strong>Location:</strong> ${location}</p>
            ${deadline ? `<p><strong>Deadline:</strong> ${new Date(deadline).toLocaleDateString()}</p>` : ''}
            <p>Log in to your WAVE 3.0 portal to view the full description and apply.</p>
            <p>Best Regards,<br>Placement Cell</p>
          </div>
        `;
        
        // Notice we DO NOT use 'await' here. This allows the loop to run instantly in the background.
        sendEmail(student.email, subject, html).catch(err => console.error("Email Error:", err));
        
        // SMS Logic
        if (student.mobileNumber) {
          let formattedPhone = student.mobileNumber.toString().trim();
          if (!formattedPhone.startsWith('+')) {
             formattedPhone = `+91${formattedPhone}`;
          }
          sendSMS(formattedPhone, smsBody).catch(err => console.error("SMS Error:", err));
        }
      }
    } catch (notificationError) {
      console.error('Background Notification Error:', notificationError);
    }

  } catch (error) {
    console.error('Create Job Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: error.message || 'Failed to create job' });
    }
  }
};

// @desc    Update a job
// @route   PUT /api/admin/jobs/:id
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const fields = ['title', 'companyName', 'description', 'skills', 'salary', 'location', 'deadline', 'driveDate', 'minCGPA', 'eligibleBranches', 'prepFull', 'prepMedium', 'prepQuick'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    });

    const updated = await job.save();
    res.json(updated);
  } catch (error) {
    console.error('Update Job Error:', error);
    res.status(500).json({ message: error.message || 'Failed to update job' });
  }
};

// @desc    Delete a job
// @route   DELETE /api/admin/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted' });
  } catch (error) {
    console.error('Delete Job Error:', error);
    res.status(500).json({ message: error.message || 'Failed to delete job' });
  }
};

// @desc    Update preparation guidance for a job
// @route   PUT /api/admin/jobs/:id/preparation
const updatePreparation = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const { prepFull, prepMedium, prepQuick } = req.body;
    if (prepFull !== undefined) job.prepFull = prepFull;
    if (prepMedium !== undefined) job.prepMedium = prepMedium;
    if (prepQuick !== undefined) job.prepQuick = prepQuick;

    const updated = await job.save();
    res.json(updated);
  } catch (error) {
    console.error('Update Preparation Error:', error);
    res.status(500).json({ message: error.message || 'Failed to update preparation guidance' });
  }
};

// @desc    Get all jobs with applicant count
// @route   GET /api/admin/jobs
const getJobsWithStats = async (req, res) => {
  try {
    const jobs = await Job.find({}).sort({ createdAt: -1 });

    const jobsWithStats = await Promise.all(
      jobs.map(async (job) => {
        const applicantCount = await Application.countDocuments({ job: job._id });
        return { ...job.toObject(), applicantCount };
      })
    );

    res.json(jobsWithStats);
  } catch (error) {
    console.error('Get Jobs Error:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch jobs' });
  }
};

// ==================== APPLICATION MANAGEMENT ====================

// @desc    Get all applications with filters
// @route   GET /api/admin/applications?job=&status=&branch=
const getAllApplications = async (req, res) => {
  try {
    const { job, status, branch } = req.query;
    const filter = {};

    if (job) filter.job = job;
    if (status) filter.status = status;

    let applications = await Application.find(filter)
      .populate('applicant', 'name email rollNumber')
      .populate('job', 'title companyName')
      .sort({ createdAt: -1 });

    // Filter by branch if provided (branch is in Profile, not Application)
    if (branch) {
      const profilesInBranch = await Profile.find({ branch }).select('user');
      const userIds = profilesInBranch.map((p) => p.user.toString());
      applications = applications.filter((app) =>
        userIds.includes(app.applicant._id.toString())
      );
    }

    res.json(applications);
  } catch (error) {
    console.error('Get Applications Error:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch applications' });
  }
};

// @desc    Update application status
// @route   PUT /api/admin/applications/:id/status
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    // CRITICAL: We added .populate('applicant') so we can get their email and mobileNumber!
    const application = await Application.findById(req.params.id)
      .populate('job', 'title companyName')
      .populate('applicant', 'name email mobileNumber'); 

    if (!application) return res.status(404).json({ message: 'Application not found' });

    application.status = status;
    application.lastUpdated = Date.now();
    await application.save();

    // 1. Create internal database notification (existing logic)
    const formattedStatus = status.replace('_', ' ').toUpperCase();
    await Notification.create({
      recipient: application.applicant._id,
      message: `Your application for "${application.job.title}" at ${application.job.companyName} has been updated to: ${formattedStatus}`,
      type: 'status_update',
    });

    // 2. Send Real-time Email
    const subject = `Update: Job Application Status - ${application.job.companyName}`;
    const html = `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #0284c7;">WAVE 3.0 Campus Placement</h2>
        <p>Hi <strong>${application.applicant.name}</strong>,</p>
        <p>Your application status for the <strong>${application.job.title}</strong> role at <strong>${application.job.companyName}</strong> has been updated.</p>
        <p>New Status: <strong style="color: #16a34a;">${formattedStatus}</strong></p>
        <p>Log in to your WAVE 3.0 portal for more details.</p>
        <p>Best Regards,<br>Placement Cell</p>
      </div>
    `;
    await sendEmail(application.applicant.email, subject, html);

    // 3. Send Real-time SMS via Twilio
    if (application.applicant.mobileNumber) {
      const smsBody = `WAVE 3.0 Update: Your application for ${application.job.companyName} has been moved to ${formattedStatus}. Check your email for details.`;
      
      let formattedPhone = application.applicant.mobileNumber.toString().trim();
      if (!formattedPhone.startsWith('+')) {
         formattedPhone = `+91${formattedPhone}`;
      }
      
      await sendSMS(formattedPhone, smsBody);
    }

    res.json(application);
  } catch (error) {
    console.error('Update Application Status Error:', error);
    res.status(500).json({ message: error.message || 'Failed to update status' });
  }
};

// ==================== STUDENT MANAGEMENT ====================

// @desc    Get all students with optional search
// @route   GET /api/admin/students?search=
const getAllStudents = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { role: 'student' };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const students = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    console.error('Get Students Error:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch students' });
  }
};

// @desc    Get student detail with profile and application history
// @route   GET /api/admin/students/:id
const getStudentDetail = async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select('-password');
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const profile = await Profile.findOne({ user: student._id });
    const applications = await Application.find({ applicant: student._id })
      .populate('job', 'title companyName')
      .sort({ createdAt: -1 });

    res.json({ student, profile, applications });
  } catch (error) {
    console.error('Get Student Detail Error:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch student details' });
  }
};

// @desc    Toggle student active status (suspend/activate)
// @route   PUT /api/admin/students/:id/toggle
const toggleStudentStatus = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    student.isActive = !student.isActive;
    await student.save();

    res.json({ message: `Student ${student.isActive ? 'activated' : 'suspended'}`, isActive: student.isActive });
  } catch (error) {
    console.error('Toggle Student Status Error:', error);
    res.status(500).json({ message: error.message || 'Failed to toggle status' });
  }
};

// ==================== ANALYTICS ====================

// @desc    Get analytics data
// @route   GET /api/admin/analytics
const getAnalytics = async (req, res) => {
  try {
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const selectedCount = await Application.countDocuments({ status: 'selected' });

    // Branch-wise stats
    const branchWiseStats = await Profile.aggregate([
      { $match: { branch: { $ne: '' } } },
      { $group: { _id: '$branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Most applied job
    const mostAppliedJob = await Application.aggregate([
      { $group: { _id: '$job', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
      {
        $lookup: {
          from: 'jobs',
          localField: '_id',
          foreignField: '_id',
          as: 'jobInfo',
        },
      },
      { $unwind: '$jobInfo' },
    ]);

    // Monthly application trends (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrends = await Application.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Status distribution
    const statusDistribution = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      totalJobs,
      totalApplications,
      totalStudents,
      selectedCount,
      branchWiseStats,
      mostAppliedJob: mostAppliedJob[0] || null,
      monthlyTrends,
      statusDistribution,
    });
  } catch (error) {
    console.error('Analytics Error:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch analytics' });
  }
};


// @desc    Manually trigger deadline reminder emails
// @route   POST /api/admin/jobs/trigger-deadline-emails
const triggerDeadlineEmails = async (req, res) => {
  try {
    // 1. Find jobs where the deadline is in the next 3 days
    const deadlineWindow = new Date();
    deadlineWindow.setDate(deadlineWindow.getDate() + 3);
    const now = new Date();

    const upcomingJobs = await Job.find({
      deadline: { $gte: now, $lte: deadlineWindow }
    });

    if (upcomingJobs.length === 0) {
      return res.status(200).json({ message: 'No upcoming deadlines within 3 days.' });
    }

    // 2. Fetch active students
    const students = await User.find({ role: 'student', isActive: true });
    let emailsSent = 0;

    // 3. Loop and send emails only to those who haven't applied
    for (const job of upcomingJobs) {
      for (const student of students) {
        const alreadyApplied = await Application.exists({ applicant: student._id, job: job._id });
        
        if (!alreadyApplied) {
          const subject = `Urgent: Application Deadline Approaching for ${job.companyName}`;
          const html = `
            <div style="font-family: Arial, sans-serif; color: #333;">
              <h2 style="color: #0284c7;">WAVE 3.0 Campus Placement</h2>
              <p>Hi <strong>${student.name}</strong>,</p>
              <p>This is a quick reminder that the application deadline for the <strong>${job.title}</strong> role at <strong>${job.companyName}</strong> is approaching on <strong>${new Date(job.deadline).toLocaleDateString()}</strong>.</p>
              <p>Please log in to your portal immediately to complete your application before the window closes.</p>
              <p>Best Regards,<br>Placement Cell</p>
            </div>
          `;
         await sendEmail(student.email, subject, html);
          
          // --- NEW SMS LOGIC ---
          // Using the exact database column: mobileNumber
          if (student.mobileNumber) { 
            const smsBody = `WAVE 3.0 Alert: Application deadline for ${job.companyName} is approaching on ${new Date(job.deadline).toLocaleDateString()}. Check your email for details & apply now!`;
            
            // Format number to ensure it has the +91 country code for Twilio
            let formattedPhone = student.mobileNumber.toString().trim();
            if (!formattedPhone.startsWith('+')) {
               formattedPhone = `+91${formattedPhone}`; // Default to India if no code exists
            }
            
            await sendSMS(formattedPhone, smsBody);
          }

          emailsSent++;
        }
      }
    }

    res.status(200).json({ message: `Successfully scanned and sent ${emailsSent} reminder emails.` });
  } catch (error) {
    console.error('Trigger Emails Error:', error);
    res.status(500).json({ message: error.message || 'Failed to send deadline emails' });
  }
};

export {
  createJob,
  updateJob,
  deleteJob,
  updatePreparation,
  getJobsWithStats,
  getAllApplications,
  updateApplicationStatus,
  getAllStudents,
  getStudentDetail,
  toggleStudentStatus,
  getAnalytics,
  triggerDeadlineEmails,
};
