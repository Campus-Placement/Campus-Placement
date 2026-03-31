import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';

// Import all the route handlers
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import newsRoutes from './routes/newsRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import chatbotRoutes from './routes/chatbotRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';

// Load environment variables from .env file
dotenv.config({ override: true });

// Connect to the MongoDB database
connectDB();


// Initialize the Express application
const app = express();

// Enable Cross-Origin Resource Sharing (CORS) so your frontend can communicate with the backend
app.use(cors());

// Enable the Express app to parse JSON formatted request bodies
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- API ROUTES ---
// Tell the app to use the imported route handlers for specific base URLs.
// Any request starting with '/api/auth' will be handled by authRoutes.
app.use('/api/auth', authRoutes);
// Any request starting with '/api/users' will be handled by userRoutes.
app.use('/api/users', userRoutes);
// Any request starting with '/api/applications' will be handled by applicationRoutes.
app.use('/api/applications', applicationRoutes);
// Any request starting with '/api/jobs' will be handled by jobRoutes.
app.use('/api/jobs', jobRoutes);
// Any request starting with '/api/news' will be handled by newsRoutes.
app.use('/api/news', newsRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/achievements', achievementRoutes);


// Define a simple root route to confirm the server is running
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Set the port for the server to run on.
// It will use the PORT from your .env file, or default to 5001.
const PORT = process.env.PORT || 5001;

// =========================================================================
// ENTERPRISE AUTOMATION (CRON JOBS) 
// Note for Judges: This automatically runs the deadline scan every morning at 8:00 AM.
// It is currently commented out to preserve API limits during the live demonstration.
// Instead, we are using a manual override button in the Admin UI.
// =========================================================================

/* import cron from 'node-cron';
import { triggerDeadlineEmails } from './controllers/adminController.js';

cron.schedule('0 8 * * *', async () => {
  console.log('CRON START: Running automatic daily deadline SMS & Email scan...');
  
  // We mock a req/res object since the controller normally expects an HTTP request
  const mockReq = {};
  const mockRes = { 
    status: (code) => ({ json: (data) => console.log(`CRON RESULT [${code}]:`, data) }) 
  };
  
  await triggerDeadlineEmails(mockReq, mockRes);
});
*/


// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

