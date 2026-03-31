import express from 'express';
const router = express.Router();
import { registerUser, loginUser, registerAdmin } from '../controllers/authController.js';
import { sendOTP, verifyOTP } from '../controllers/otpController.js';

router.route('/register').post(registerUser);
router.route('/login').post(loginUser);
router.route('/register-admin').post(registerAdmin);
router.route('/send-otp').post(sendOTP);
router.route('/verify-otp').post(verifyOTP);

export default router;
