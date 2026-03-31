import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    skills: {
      type: [String],
      required: true,
    },
    salary: {
      type: String,
      default: 'Not disclosed',
    },
    location: {
      type: String,
      required: true,
    },
    postedDate: {
      type: Date,
      default: Date.now,
    },
    deadline: {
      type: Date,
    },
    minCGPA: {
      type: Number,
      default: 0,
    },
    eligibleBranches: {
      type: [String],
      default: [],
    },
    driveDate: {
      type: Date,
    },
    // Preparation guidance sections
    prepFull: {
      topics: { type: [String], default: [] },
      leetcodeLinks: { type: [String], default: [] },
      resources: { type: [String], default: [] },
      tips: { type: [String], default: [] },
    },
    prepMedium: {
      topics: { type: [String], default: [] },
      leetcodeLinks: { type: [String], default: [] },
      resources: { type: [String], default: [] },
      tips: { type: [String], default: [] },
    },
    prepQuick: {
      topics: { type: [String], default: [] },
      leetcodeLinks: { type: [String], default: [] },
      resources: { type: [String], default: [] },
      tips: { type: [String], default: [] },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` timestamps
    timestamps: true,
  }
);

const Job = mongoose.model('Job', jobSchema);
export default Job;

