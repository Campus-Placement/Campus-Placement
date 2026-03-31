import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    // This creates a direct link to the main User document.
    // It ensures every profile belongs to exactly one user.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
      unique: true, // A user can only have one profile
    },
    // The rest of the fields are from the application form
    phone: { type: String, default: '' },
    branch: { type: String, default: '' },
    year: { type: String, default: '' },
    semester: { type: String, default: '' },
    cgpa: { type: Number, default: 0 },
    backlogs: { type: Number, default: 0 },
    skills: { type: [String], default: [] }, // Stored as an array of strings
    achievements: { type: [String], default: [] }, // Stored as an array of strings
    internships: { type: [String], default: [] },
    sectorInterest: { type: String, default: '' },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` timestamps
    timestamps: true,
  }
);

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;

