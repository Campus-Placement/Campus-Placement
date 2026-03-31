// applicationController.js

import Application from '../models/applicationModel.js';
import Profile from '../models/profileModel.js';

// Helper to generate a unique token
const generateUniqueToken = async () => {
  while (true) {
    const token = `APP${Math.floor(100000 + Math.random() * 900000)}`;
    const existing = await Application.findOne({ token });
    if (!existing) return token;
  }
};

// Submit application and sync profile
export const submitApplication = async (req, res) => {
  try {
    const { jobId, ...profileData } = req.body;
    const userId = req.user.id;
    if (!jobId) return res.status(400).json({ message: "Job ID is required" });

    // Update student's profile and remove old internshipDetails field
    await Profile.findOneAndUpdate(
      { user: userId },
      { $set: profileData, $unset: { internshipDetails: 1 } },
      { new: true, upsert: true }
    );

    // Generate token
    const token = await generateUniqueToken();

    // Save application
    const application = new Application({
      token,
      applicant: userId,
      job: jobId,
      profileSnapshot: profileData // capture fields at time of application
    });
    const created = await application.save();

    return res.status(201).json({ token: created.token });
  } catch (error) {
    console.error("Error submitting app:", error);
    res.status(500).json({ message: "Server error, please try again" });
  }
};

// Get application status by token
export const getApplicationStatusByToken = async (req, res) => {
  try {
    const { token } = req.params;
    const application = await Application.findOne({ token })
      .populate('applicant')
      .populate('job');
    if (!application) return res.status(404).json({ message: "Token not found" });

    // Return all details
    res.status(200).json({
      student: application.applicant,
      profile: application.profileSnapshot, // or populated profile
      company: application.job.company,
      jobTitle: application.job.title,
      token: application.token,
      status: application.status
    });
  } catch (error) {
    res.status(500).json({ message: "Status lookup error" });
  }
};
