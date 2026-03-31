import OTP from '../models/otpModel.js';
import User from '../models/userModel.js';
import sendEmail from '../utils/sendEmail.js';

// Generate a random 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// @desc    Send OTP to email for verification
// @route   POST /api/auth/send-otp
// @access  Public
export const sendOTP = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: 'An account with this email already exists' });
  }

  try {
    // Delete any previous OTPs for this email
    await OTP.deleteMany({ email });

    const otp = generateOTP();

    // Save OTP to database (auto-expires in 5 minutes via TTL index)
    await OTP.create({ email, otp });

    // Send email
    const html = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 480px; margin: 0 auto; background: #0c0a1d; border-radius: 16px; overflow: hidden; border: 1px solid rgba(6,182,212,0.2);">
        <div style="background: linear-gradient(135deg, #06b6d4, #3b82f6); padding: 32px 24px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">WAVE 3.0</h1>
          <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0; font-size: 11px; letter-spacing: 3px; text-transform: uppercase;">Campus Portal</p>
        </div>
        <div style="padding: 32px 24px; text-align: center;">
          <p style="color: #9ca3af; font-size: 14px; margin: 0 0 8px;">Your verification code is</p>
          <div style="background: rgba(6,182,212,0.08); border: 1px solid rgba(6,182,212,0.2); border-radius: 12px; padding: 20px; margin: 16px 0;">
            <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #06b6d4; font-family: monospace;">${otp}</span>
          </div>
          <p style="color: #6b7280; font-size: 13px; margin: 16px 0 0;">This code expires in <strong style="color: #f59e0b;">5 minutes</strong></p>
          <p style="color: #4b5563; font-size: 12px; margin: 20px 0 0;">If you didn't request this code, please ignore this email.</p>
        </div>
        <div style="padding: 16px 24px; border-top: 1px solid rgba(255,255,255,0.05); text-align: center;">
          <p style="color: #374151; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; margin: 0;">Secure Verification &bull; Wave 3.0</p>
        </div>
      </div>
    `;

    await sendEmail(email, 'WAVE 3.0 - Email Verification OTP', html);

    res.json({ message: 'OTP sent successfully to your email' });
  } catch (error) {
    console.error('Send OTP Error:', error);

    // Check if it's an email delivery failure
    if (error.code === 'EENVELOPE' || error.responseCode === 550 || error.responseCode === 553) {
      return res.status(400).json({ message: 'Invalid email address. Please check and try again.' });
    }
    if (error.code === 'EAUTH') {
      return res.status(500).json({ message: 'Email service configuration error. Contact admin.' });
    }

    res.status(500).json({ message: 'Failed to send OTP. Please try again.' });
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and OTP are required' });
  }

  try {
    const otpRecord = await OTP.findOne({ email, otp });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP. Please try again.' });
    }

    // OTP is valid — delete it
    await OTP.deleteMany({ email });

    res.json({ message: 'Email verified successfully', verified: true });
  } catch (error) {
    console.error('Verify OTP Error:', error);
    res.status(500).json({ message: 'Server error during verification' });
  }
};
