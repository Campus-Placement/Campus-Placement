import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import { chatbotRateLimiter } from '../middleware/rateLimiter.js';
// NEW: Import the executeAdminMutation function
import { handleChatMessage, executeAdminMutation } from '../controllers/chatbotController.js'; 

const router = express.Router();

// Custom middleware: Identifies the user if logged in, but allows guests too
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      console.error('Invalid token for chatbot visitor');
    }
  }
  next(); // Always proceed to the controller
};

// Use optionalAuth instead of protect
router.post('/message', optionalAuth, chatbotRateLimiter(20, 60000), handleChatMessage);

// NEW: The Admin database mutation execution route
router.post('/admin-mutate', optionalAuth, executeAdminMutation);

export default router;