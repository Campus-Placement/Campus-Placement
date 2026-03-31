import News from '../models/newsModel.js';

// Sample data for seeding the database with initial news items
const sampleNews = [
  {
    title: 'Placement Drive Announced for Tech Corp',
    content: 'Tech Corp will be conducting a virtual placement drive on the 25th of this month. All final year students are requested to register on the portal.',
    author: 'Placement Cell',
  },
  {
    title: 'Workshop on Advanced React Hooks',
    content: 'Join us for a hands-on workshop covering advanced React hooks and state management techniques. Limited seats available. Sign up in the department office.',
    author: 'CSE Department',
  },
  {
    title: 'Guest Lecture on AI and Machine Learning',
    content: 'A guest lecture by Dr. Anya Sharma from MIT on the future of AI will be held in the main auditorium this Friday.',
    author: 'College Administration',
  }
];

// @desc    Fetch all news items from the database
// @route   GET /api/news
// @access  Public
const getNews = async (req, res) => {
  try {
    // Find all documents in the 'news' collection and sort by most recent
    const newsItems = await News.find({}).sort({ publishedDate: -1 });
    res.json(newsItems);
  } catch (error)
  {
    console.error('Error fetching news:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Seed the database with sample news (for development purposes)
// @route   POST /api/news/seed
// @access  Public
const seedNews = async (req, res) => {
  try {
    // Clear out any existing news to prevent duplicates
    await News.deleteMany();
    // Insert the sampleNews array into the database
    const createdNews = await News.insertMany(sampleNews);
    res.status(201).json(createdNews);
  } catch (error) {
    console.error('Error seeding news:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export { getNews, seedNews };

