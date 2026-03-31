import User from '../models/userModel.js';
import Profile from '../models/profileModel.js';
import Application from '../models/applicationModel.js';

// @desc    Get the complete profile for the currently logged-in user
// @route   GET /api/users/profile
// @access  Private (Requires a valid token)
export const getUserProfile = async (req, res) => {
  try {
    // 1. Find the basic user details using the ID from the token.
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 2. Find the detailed profile associated with the user.
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found for this user. Please contact support.' });
    }

    // 3. Find all applications submitted by this user and populate the job details.
    const applications = await Application.find({ applicant: req.user._id })
      .sort({ createdAt: -1 })
      .populate('job', 'company title');

    // 4. Combine all the fetched data into a single JSON object.
    const profileObj = profile.toObject();

    // Migrate old internshipDetails (String) to internships (Array) if needed
    if (!profileObj.internships || profileObj.internships.length === 0) {
      if (profileObj.internshipDetails) {
        profileObj.internships = profileObj.internshipDetails
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
        // Update the DB to migrate the old field
        await Profile.findByIdAndUpdate(profile._id, {
          $set: { internships: profileObj.internships },
          $unset: { internshipDetails: 1 },
        });
      }
    }
    delete profileObj.internshipDetails;

    res.json({
      ...user.toObject(),
      ...profileObj,
      applications,
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update user profile details
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user._id; 
    
    // Separate the data that belongs to the User table vs the Profile table
    const { name, mobileNumber, rollNumber, ...profileData } = req.body;

    // 1. Update the User table (Core Info)
    const userUpdate = {};
    if (name !== undefined) userUpdate.name = name;
    if (mobileNumber !== undefined) userUpdate.mobileNumber = mobileNumber;
    if (rollNumber !== undefined) userUpdate.rollNumber = rollNumber;

    if (Object.keys(userUpdate).length > 0) {
      await User.findByIdAndUpdate(userId, { $set: userUpdate });
    }

    // 2. Update the Profile table (Extended Info)
    const updatedProfile = await Profile.findOneAndUpdate(
      { user: userId },
      { $set: profileData },
      { new: true, runValidators: true }
    );

    if (!updatedProfile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: 'Server error while updating profile' });
  }
};