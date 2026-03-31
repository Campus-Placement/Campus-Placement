import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true // Ensures every application has a unique tracking token
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User' // Direct link to the User
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Job' // Direct link to the Job/company
    },
    status: {
      type: String,
      enum: [
        'submitted',
        'under_review',
        'interview_scheduled',
        'selected',
        'rejected',
      ],
      default: 'submitted'
    },
    submittedDate: {
      type: Date,
      default: Date.now
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    },
    // Snapshot of profile at time of application
    profileSnapshot: {
      type: Object
    }
  },
  {
    timestamps: true
  }
);

const Application = mongoose.model('Application', applicationSchema);
export default Application;
