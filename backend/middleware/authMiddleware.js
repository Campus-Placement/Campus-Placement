import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

// Middleware to protect routes that require a user to be logged in
const protect = async (req, res, next) => {
  let token;

  // 1. Check if the request has an Authorization header, and if it starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // 2. Extract the token from the header (e.g., "Bearer eyJhbGci...")
      token = req.headers.authorization.split(' ')[1];

      // 3. Verify the token using the secret key from your .env file
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Use the user ID from the decoded token to find the user in the database.
      // We attach the user object to the request (`req.user`) so that our protected
      // controller functions (like getUserProfile) can know who is making the request.
      req.user = await User.findById(decoded.id).select('-password');

      // 5. If the user is found, proceed to the next step in the request-response cycle
      next();
    } catch (error) {
      console.error('Token verification failed:', error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  // If no token is found in the header, block the request
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

export { protect };

