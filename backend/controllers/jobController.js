import Job from '../models/jobModel.js';

// Sample data for seeding the database with initial job listings
const sampleJobs = [
  {
    title: 'Software Engineer Intern',
    companyName: 'Google',
    description: 'Work on exciting projects with our core engineering team. Develop and maintain critical systems.',
    skills: ['Java', 'C++', 'Problem Solving', 'Data Structures'],
    salary: '₹18-25 LPA',
    location: 'Remote',
  },
  {
    title: 'Cloud Engineer',
    companyName: 'Microsoft',
    description: 'Join the Azure team to build and scale cloud infrastructure. Focus on reliability and performance.',
    skills: ['Azure', 'Docker', 'Kubernetes', 'Python'],
    salary: '₹15-22 LPA',
    location: 'Hyderabad',
  },
  {
    title: 'Data Scientist',
    companyName: 'Amazon',
    description: 'Analyze large datasets to extract meaningful insights and drive business decisions. Build machine learning models.',
    skills: ['Python', 'Machine Learning', 'SQL', 'Statistics'],
    salary: '₹20-30 LPA',
    location: 'Bangalore',
  },
  {
    title: 'Frontend Developer',
    companyName: 'Flipkart',
    description: 'Build responsive and performant web interfaces for millions of users.',
    skills: ['React', 'JavaScript', 'CSS', 'TypeScript'],
    salary: '₹12-18 LPA',
    location: 'Bangalore',
  },
  {
    title: 'System Engineer',
    companyName: 'TCS',
    description: 'Design and maintain enterprise-level systems for global clients.',
    skills: ['Java', 'Spring Boot', 'MySQL', 'REST APIs'],
    salary: '₹3.5-4.5 LPA',
    location: 'Mumbai',
  }
];

// @desc    Fetch all jobs from the database
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  try {
    // Find all documents in the 'jobs' collection
    const jobs = await Job.find({});
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Seed the database with sample jobs (for development purposes)
// @route   POST /api/jobs/seed
// @access  Public
const seedJobs = async (req, res) => {
  try {
    // Clear out any existing jobs to prevent duplicates
    await Job.deleteMany();
    // Insert the sampleJobs array into the database
    const createdJobs = await Job.insertMany(sampleJobs);
    res.status(201).json(createdJobs);
  } catch (error) {
    console.error('Error seeding jobs:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export { getJobs, seedJobs };

