import mongoose from 'mongoose';

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true, // Every news item must have a title
    },
    content: {
      type: String,
      required: true, // Every news item must have content
    },
    author: {
      type: String,
      required: true, // Every news item must have an author (e.g., "Placement Cell")
    },
    publishedDate: {
      type: Date,
      default: Date.now, // Automatically sets the date when a news item is created
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` timestamps
    timestamps: true,
  }
);

const News = mongoose.model('News', newsSchema);
export default News;

