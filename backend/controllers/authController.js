import User from '../models/userModel.js';
import Profile from '../models/profileModel.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new user and create their associated profile
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, rollNumber, mobileNumber, collegeName, password } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    return res.status(400).json({ message: 'User with this email already exists' });
  }

  // Validate mobile number (10 digits)
  if (mobileNumber && !/^\d{10}$/.test(mobileNumber)) {
    return res.status(400).json({ message: 'Mobile number must be exactly 10 digits' });
  }

  try {
    const user = await User.create({
      name,
      email,
      rollNumber,
      mobileNumber: mobileNumber || '',
      collegeName: collegeName || '',
      password,
    });

    if (user) {
      await Profile.create({ user: user._id });

      res.status(201).json({
        message: 'User registered successfully. Please log in.',
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Authenticate a user & get a token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      if (!user.isActive) {
        return res.status(403).json({ message: 'Your account has been suspended. Contact admin.' });
      }

      res.json({
        token: generateToken(user._id),
        role: user.role,
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Register an admin account (only @vardhaman.org emails)
// @route   POST /api/auth/register-admin
// @access  Public
const registerAdmin = async (req, res) => {
  const { name, email, password } = req.body;

  if (!email || !email.endsWith('@vardhaman.org')) {
    return res.status(400).json({ message: 'Only @vardhaman.org email addresses can register as admin' });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const admin = await User.create({
      name: name || 'Admin',
      email,
      password,
      role: 'admin',
    });

    res.status(201).json({ message: 'Admin account created successfully. Please log in.' });
  } catch (error) {
    console.error('Admin Registration Error:', error);
    res.status(500).json({ message: 'Server error during admin registration' });
  }
};

export { registerUser, loginUser, registerAdmin };
