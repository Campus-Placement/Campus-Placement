import { useState, useEffect } from "react";
import { Eye, EyeOff, GraduationCap, ShieldCheck, ArrowLeft, Mail, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5001/api" });

type LoginRole = null | "student" | "admin";

// ==================== BACKGROUND IMAGE SETUP ====================
// Replace this URL with the path to your desired background image
const BACKGROUND_IMAGE_URL = "/profile.jpg"; 

function Background() {
  return (
    <>
      {/* The actual image */}
      <div 
        className="absolute inset-0 z-[-2] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${BACKGROUND_IMAGE_URL}')` }}
      />
      {/* Dark overlay to ensure the card and text stand out */}
      <div className="absolute inset-0 z-[-1] bg-black/60" />
    </>
  );
}

// Floating particles
function Particles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: `${Math.random() * 4 + 2}px`,
            height: `${Math.random() * 4 + 2}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `rgba(156,163,175,${Math.random() * 0.5 + 0.2})`,
            animation: `float ${Math.random() * 8 + 6}s infinite ease-in-out`,
            animationDelay: `${Math.random() * 5}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function Login() {
  // --- Core Routing States ---
  const [loginRole, setLoginRole] = useState<LoginRole>(null);
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  // --- UI Animation States ---
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [signupStep, setSignupStep] = useState(1); // 1, 2, or 3

  // --- Form & API States ---
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "", email: "", rollNumber: "", mobileNumber: "", collegeName: "", password: "", confirmPassword: "",
    adminId: "", adminPassword: "", studentUsername: "", studentPassword: ""
  });

  // --- OTP States ---
  const [otpStep, setOtpStep] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  // --- Validation Helpers ---
  const validateRollNumber = (r: string) => /^23881A[0-9A-Za-z]{4}$/.test(r);
  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const validateMobile = (m: string) => /^\d{10}$/.test(m);

  const handleInputChange = (field: string, value: string) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const resetForm = () => {
    setFormData({ name: "", email: "", rollNumber: "", mobileNumber: "", collegeName: "", password: "", confirmPassword: "", adminId: "", adminPassword: "", studentUsername: "", studentPassword: "" });
    setIsAdminMode(false);
    setIsFlipped(false);
    setSignupStep(1);
    setOtpStep(false);
    setOtpValue("");
    setEmailVerified(false);
    setResendTimer(0);
    setShowPassword(false);
  };

  // --- Step Navigation Logic ---
  const handleNextStep = () => {
    if (signupStep === 1) {
      if (!formData.name.trim()) { toast.error("Please enter your full name"); return; }
      if (!validateEmail(formData.email)) { toast.error("Please enter a valid email"); return; }
      setSignupStep(2);
    } else if (signupStep === 2) {
      if (!validateRollNumber(formData.rollNumber)) { toast.error("Roll number must be format: 23881AXXXX"); return; }
      if (!validateMobile(formData.mobileNumber)) { toast.error("Mobile number must be 10 digits"); return; }
      setSignupStep(3);
    }
  };

  const handlePrevStep = () => {
    if (signupStep > 1) setSignupStep(signupStep - 1);
  };

  // --- API Integrations ---

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signupStep !== 3) return;

    if (!formData.collegeName.trim()) { toast.error("Please enter your college name"); return; }
    if (formData.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (formData.password !== formData.confirmPassword) { toast.error("Passwords do not match!"); return; }

    setOtpLoading(true);
    try {
      await API.post("/auth/send-otp", { email: formData.email });
      toast.success("OTP sent to " + formData.email);
      setOtpStep(true);
      setOtpValue("");
      setResendTimer(60);
      setIsFlipped(false); // Unflip to show OTP screen
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to send OTP.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyAndRegister = async () => {
    if (otpValue.length !== 6) { toast.error("Please enter the 6-digit OTP"); return; }
    setOtpLoading(true);
    try {
      const { data: verifyData } = await API.post("/auth/verify-otp", { email: formData.email, otp: otpValue });
      if (!verifyData.verified) { toast.error("Verification failed"); setOtpLoading(false); return; }
      setEmailVerified(true);

      // We only have Student registration in this new flow
      await API.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        rollNumber: formData.rollNumber.toUpperCase(),
        mobileNumber: formData.mobileNumber,
        collegeName: formData.collegeName.trim(),
        password: formData.password,
      });

      toast.success("Account created successfully! Please login.");
      resetForm();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Something went wrong.");
      if (emailVerified) setOtpStep(false);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent, role: "student" | "admin") => {
    e.preventDefault();
    setLoading(true);
    
    const loginIdentifier = role === "admin" ? formData.adminId : formData.studentUsername;
    const loginPassword = role === "admin" ? formData.adminPassword : formData.studentPassword;

    try {
      const { data } = await API.post("/auth/login", { email: loginIdentifier, password: loginPassword });
      if (role === "admin" && data.role !== "admin") { toast.error("Account lacks admin access"); setLoading(false); return; }
      if (role === "student" && data.role === "admin") { toast.error("Please use Admin login"); setLoading(false); return; }
      
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      toast.success(`Welcome back, ${role}!`);
      navigate(data.role === "admin" ? "/admin" : "/home");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };


  // ==================== RENDER: ROLE SELECTION (LANDING) ====================
  if (loginRole === null) {
    return (
      <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center font-[Poppins]">
        <Background />
        <Particles />
        <div className={`relative z-10 w-full max-w-4xl mx-auto px-6 transition-all duration-1000 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}>
          <div className="text-center mb-14">
            <h1 className="text-7xl font-black tracking-tighter mb-5 text-white drop-shadow-[0_0_20px_rgba(156,163,175,0.5)]">
              WAVE 3.0
            </h1>
            <p className="text-[#9ca3af] text-base max-w-sm mx-auto leading-relaxed">
              Connecting talent with opportunity.<br />Your future starts here.
            </p>
          </div>
          <div className="text-center mt-10">
            <button
              onClick={() => { setLoginRole("student"); resetForm(); }}
              className="bg-[rgba(156,163,175,0.1)] hover:bg-[rgba(156,163,175,0.2)] text-[#9ca3af] border border-[#9ca3af] font-bold py-3 px-10 rounded-none shadow-[0_0_20px_rgba(156,163,175,0.3)] transition-all duration-300 tracking-widest uppercase backdrop-blur-md"
            >
              Enter Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== RENDER: OTP SCREEN ====================
  if (otpStep) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center font-[Poppins]">
        <Background />
        <Particles />
        <div className="relative z-10 w-full max-w-[440px] mx-auto px-6">
          <button onClick={() => { setOtpStep(false); setIsFlipped(true); }} className="flex items-center gap-2 text-[#9ca3af] hover:text-white transition-all mb-8 group">
            <div className="w-8 h-8 rounded-full border border-[#9ca3af] flex items-center justify-center group-hover:border-white transition-all z-50 backdrop-blur-sm">
              <ArrowLeft className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-medium drop-shadow-md">Back to sign up</span>
          </button>

          <div className="relative rounded-none p-[1px] overflow-hidden border border-[rgba(255,255,255,0.05)] shadow-[0_0_30px_rgba(156,163,175,0.2),inset_0_0_10px_rgba(255,255,255,0.02)] bg-[rgba(10,10,10,0.4)] backdrop-blur-xl">
            <div className="relative p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-full mx-auto mb-5 flex items-center justify-center border border-[#9ca3af] shadow-[0_0_15px_rgba(156,163,175,0.4)]">
                  {emailVerified ? <CheckCircle2 className="h-8 w-8 text-[#9ca3af]" /> : <Mail className="h-8 w-8 text-[#9ca3af]" />}
                </div>
                <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">{emailVerified ? "Verified!" : "Verify Email"}</h2>
                <p className="text-[#9ca3af] text-sm">
                  {emailVerified ? "Creating your account..." : <>Code sent to <span className="text-white font-semibold">{formData.email}</span></>}
                </p>
              </div>

              {!emailVerified && (
                <>
                  <div className="mb-6">
                    <input
                      type="text" inputMode="numeric" maxLength={6} value={otpValue}
                      onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="0 0 0 0 0 0"
                      className="w-full h-16 text-center text-3xl font-black tracking-[16px] text-white bg-transparent border-b-2 border-[#4b5563] focus:border-[#9ca3af] outline-none font-mono transition-colors placeholder:text-gray-700"
                    />
                  </div>
                  <button
                    onClick={handleVerifyAndRegister} disabled={otpLoading || otpValue.length !== 6}
                    className="w-full bg-[rgba(156,163,175,0.1)] hover:bg-[rgba(156,163,175,0.2)] text-[#9ca3af] border border-[#9ca3af] font-semibold py-3 rounded-none shadow-[0_0_15px_rgba(156,163,175,0.3)] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center backdrop-blur-md"
                  >
                    {otpLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify & Create Account"}
                  </button>
                  <div className="flex items-center justify-between mt-5">
                    <button type="button" onClick={() => { setOtpStep(false); setIsFlipped(true); }} className="text-xs text-gray-400 hover:text-white transition-colors">Wrong email?</button>
                    <button type="button" onClick={handleSignupSubmit} disabled={resendTimer > 0 || otpLoading} className={`text-xs transition-colors ${resendTimer > 0 ? "text-gray-600 cursor-not-allowed" : "text-[#9ca3af] hover:text-white"}`}>
                      {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }


  // ==================== RENDER: MAIN 3D LOGIN / SIGNUP ====================
  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden font-[Poppins]">
      
      {/* Background Layer Setup */}
      <Background />
      <Particles />

      <style>{`
        /* Embedded CSS - removed global body styles so it plays nice with React */
        .scene { perspective: 2000px; width: 850px; height: 500px; z-index: 10;}
        .card-3d-wrapper { width: 100%; height: 100%; position: relative; transition: transform 0.9s cubic-bezier(0.4, 0, 0.2, 1); transform-style: preserve-3d; }
        .card-3d-wrapper.is-flipped { transform: rotateX(180deg); }
        
        /* Core Glass Structure */
        .glass-panel { 
          position: absolute; inset: 0; -webkit-backface-visibility: hidden; backface-visibility: hidden; 
          border-radius: 0; border: 1px solid rgba(255, 255, 255, 0.05); 
          box-shadow: 0 0 30px rgba(156, 163, 175, 0.3), inset 0 0 10px rgba(255, 255, 255, 0.02); 
          overflow: hidden; 
          background: rgba(10, 10, 10, 0.15); /* Transparent base */
          backdrop-filter: blur(6px); 
          -webkit-backdrop-filter: blur(6px);
        }
        
        .card-front { z-index: 2; transform: rotateX(0deg); }
        .card-back { transform: rotateX(180deg); background: rgba(10, 10, 10, 0.15); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); z-index: 1; pointer-events: none; }
        .card-3d-wrapper.is-flipped .card-front { pointer-events: none; }
        .card-3d-wrapper.is-flipped .card-back { pointer-events: auto; z-index: 3; }
        .glass-panel::before { content: ''; position: absolute; inset: 0; box-shadow: inset 0 5px 15px -10px rgba(255, 255, 255, 0.1); pointer-events: none; z-index: 49; }
        .glass-panel::after { content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 50; background: linear-gradient(110deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.01) 40%, rgba(255, 255, 255, 0) 60%, rgba(255, 255, 255, 0.005) 80%, rgba(255, 255, 255, 0.02) 100%); }
        
        /* Transparent Geometry Panels */
        .panel { position: absolute; top: 0; height: 100%; transition: all 0.7s cubic-bezier(0.4, 0, 0.2, 1) 0.9s; display: flex; flex-direction: column; justify-content: center; }
        .panel-left { left: 0; width: 100%; background: transparent; clip-path: polygon(0 0, 65% 0, 40% 100%, 0 100%); z-index: 2; border-right: 1px solid rgba(255,255,255,0.05); }
        .panel-right { right: 0; width: 100%; background: rgba(156, 163, 175, 0.08); clip-path: polygon(65% 0, 100% 0, 100% 100%, 40% 100%); z-index: 1; }
        
        .card-front.admin-mode .panel-left { background: rgba(156, 163, 175, 0.08); clip-path: polygon(0 0, 35% 0, 60% 100%, 0 100%); z-index: 1; border-right: none;}
        .card-front.admin-mode .panel-right { background: transparent; clip-path: polygon(35% 0, 100% 0, 100% 100%, 60% 100%); z-index: 2; border-left: 1px solid rgba(255,255,255,0.05);}
        
        /* Content & Animation Logic */
        .content { position: absolute; width: 45%; padding: 2rem; z-index: 10; }
        .student-form { left: 5%; pointer-events: auto; }
        .card-front.admin-mode .student-form { pointer-events: none; }
        .welcome-text-right { right: 5%; pointer-events: auto; text-align: right; }
        .card-front.admin-mode .welcome-text-right { pointer-events: none; }
        .admin-form { right: 5%; pointer-events: none; text-align: right; }
        .card-front.admin-mode .admin-form { pointer-events: auto; }
        .welcome-text-left { left: 2%; pointer-events: none; text-align: left; }
        .card-front.admin-mode .welcome-text-left { pointer-events: auto; }
        
        .animate-item { transition-property: opacity, transform, background-color; transition-duration: 0.4s, 0.6s, 0.3s; transition-timing-function: ease-in-out, cubic-bezier(0.4, 0, 0.2, 1), ease; }
        .student-form .animate-item { opacity: 1; transform: translateX(0); transition-delay: calc(1.6s + (var(--i) * 0.1s)), calc(1.6s + (var(--i) * 0.1s)), 0s; }
        .card-front.admin-mode .student-form .animate-item { opacity: 0; transform: translateX(-150px); transition-delay: calc(var(--i) * 0.1s), calc(var(--i) * 0.1s), 0s; }
        .admin-form .animate-item { opacity: 0; transform: translateX(150px); transition-delay: calc(var(--i) * 0.1s), calc(var(--i) * 0.1s), 0s; }
        .card-front.admin-mode .admin-form .animate-item { opacity: 1; transform: translateX(0); transition-delay: calc(1.6s + (var(--i) * 0.1s)), calc(1.6s + (var(--i) * 0.1s)), 0s; }
        .welcome-text-right .animate-item { opacity: 1; transform: translateX(0); transition-delay: calc(1.6s + (var(--i) * 0.1s)), calc(1.6s + (var(--i) * 0.1s)), 0s; }
        .card-front.admin-mode .welcome-text-right .animate-item { opacity: 0; transform: translateX(150px); transition-delay: calc(var(--i) * 0.1s), calc(var(--i) * 0.1s), 0s; }
        .welcome-text-left .animate-item { opacity: 0; transform: translateX(-150px); transition-delay: calc(var(--i) * 0.1s), calc(var(--i) * 0.1s), 0s; }
        .card-front.admin-mode .welcome-text-left .animate-item { opacity: 1; transform: translateX(0); transition-delay: calc(1.6s + (var(--i) * 0.1s)), calc(1.6s + (var(--i) * 0.1s)), 0s; }
        
        /* Inputs & Buttons */
        .input-group { position: relative; width: 100%; }
        .input-group i { position: absolute; top: 50%; transform: translateY(-50%); color: #6b7280; transition: color 0.3s; }
        .student-form .input-group i, .back-form .input-group i { left: 0; }
        .admin-form .input-group i { right: 0; }
        .custom-input { width: 100%; background: transparent; border: none; border-bottom: 2px solid rgba(255,255,255,0.2); color: white; padding: 0.75rem 0; outline: none; transition: border-color 0.3s; }
        .student-form .custom-input { padding-left: 1.75rem; }
        .admin-form .custom-input { padding-right: 1.75rem; text-align: right; }
        .custom-input:focus { border-bottom-color: #9ca3af; }
        .custom-input:focus + i, .custom-input:not(:placeholder-shown) + i { color: #9ca3af; }
        
        /* Back Form Specific centering for inputs */
        .back-form { width: 100%; height: 100%; left: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .back-form-input-wrapper { position: relative; width: 100%; margin-bottom: 1.5rem; }
        .back-form-input-wrapper i { position: absolute; top: 50%; transform: translateY(-50%); color: #6b7280; transition: color 0.3s; left: 0;}
        .back-form-input-wrapper .custom-input { text-align: center; padding-left: 0; padding-right: 0; }
        .back-form-input-wrapper .custom-input:focus + i, .back-form-input-wrapper .custom-input:not(:placeholder-shown) + i { color: #9ca3af; }

        /* Transparent Buttons */
        .bg-custom-gray { background-color: rgba(156, 163, 175, 0.1); border: 1px solid #9ca3af; color: #9ca3af; }
        .hover\\:bg-custom-gray-light:hover { background-color: rgba(156, 163, 175, 0.2); color: white;}
        .text-custom-gray { color: #9ca3af; }
        .hover\\:text-custom-gray-light:hover { color: #d1d5db; }
        .shadow-custom-gray { box-shadow: 0 0 15px rgba(156, 163, 175, 0.2); }
        
        @keyframes float { 0% { transform: translateY(0px) translateX(0px); opacity: 0; } 50% { opacity: 1; } 100% { transform: translateY(-100px) translateX(50px); opacity: 0; } }
      `}</style>

      <div className="scene">
        <div className={`card-3d-wrapper ${isFlipped ? "is-flipped" : ""}`}>
            
          {/* ================= FRONT FACE (LOGINS) ================= */}
          <div className={`glass-panel card-front ${isAdminMode ? "admin-mode" : ""}`}>
              
            <div className="panel panel-left">
              <div className="content student-form flex flex-col items-start">
                <h2 className="text-3xl font-bold text-white mb-8 tracking-wide drop-shadow-md animate-item" style={{ "--i": 0 } as React.CSSProperties}>Student Login</h2>
                <form className="w-[90%]" onSubmit={(e) => handleLoginSubmit(e, "student")}>
                  <div className="input-group mb-6 animate-item" style={{ "--i": 1 } as React.CSSProperties}>
                    <input type="text" placeholder="Email" className="custom-input" required 
                           value={formData.studentUsername} onChange={(e) => handleInputChange("studentUsername", e.target.value)} />
                    <i className="fa-solid fa-user"></i>
                  </div>
                  <div className="input-group mb-6 animate-item" style={{ "--i": 2 } as React.CSSProperties}>
                    <input type={showPassword ? "text" : "password"} placeholder="Password" className="custom-input" required 
                           value={formData.studentPassword} onChange={(e) => handleInputChange("studentPassword", e.target.value)} />
                    <i className="fa-solid fa-lock"></i>
                  </div>
                  <button type="submit" disabled={loading} className="mt-6 w-full bg-custom-gray hover:bg-custom-gray-light font-semibold py-3 rounded-none shadow-custom-gray animate-item transition-colors duration-300 flex justify-center items-center backdrop-blur-md" style={{ "--i": 3 } as React.CSSProperties}>
                    {loading && loginRole === "student" ? <Loader2 className="h-5 w-5 animate-spin" /> : "Login"}
                  </button>
                  <p className="text-gray-300 text-sm mt-6 text-center w-full relative z-20 animate-item" style={{ "--i": 4 } as React.CSSProperties}>
                    Don't have an account? <br />
                    <span onClick={() => { setIsFlipped(true); setSignupStep(1); }} className="text-custom-gray font-bold hover:text-custom-gray-light hover:underline cursor-pointer transition-colors duration-300">Sign Up</span>
                  </p>
                  <p className="text-gray-400 text-xs mt-4 text-center w-full relative z-20 animate-item" style={{ "--i": 5 } as React.CSSProperties}>
                    <span onClick={() => setIsAdminMode(true)} className="text-gray-400 hover:text-white hover:underline cursor-pointer transition-colors">Admin Login &rarr;</span>
                  </p>
                </form>
              </div>
              <div className="content welcome-text-left flex flex-col justify-center h-full">
                <h2 className="text-5xl font-bold text-white tracking-widest uppercase drop-shadow-[0_4px_4px_rgba(0,0,0,0.6)] animate-item" style={{ "--i": 0 } as React.CSSProperties}>WELCOME<br/>ADMIN!</h2>
              </div>
            </div>

            <div className="panel panel-right">
              <div className="content admin-form flex flex-col items-end">
                <h2 className="text-3xl font-bold text-white mb-8 tracking-wide drop-shadow-md animate-item" style={{ "--i": 0 } as React.CSSProperties}>Admin Login</h2>
                <form className="w-[90%]" onSubmit={(e) => handleLoginSubmit(e, "admin")}>
                  <div className="input-group mb-6 animate-item" style={{ "--i": 1 } as React.CSSProperties}>
                    <input type="text" placeholder="Admin Email" className="custom-input" required 
                           value={formData.adminId} onChange={(e) => handleInputChange("adminId", e.target.value)} />
                    <i className="fa-solid fa-user-shield"></i>
                  </div>
                  <div className="input-group mb-6 animate-item" style={{ "--i": 2 } as React.CSSProperties}>
                    <input type={showPassword ? "text" : "password"} placeholder="Password" className="custom-input" required 
                           value={formData.adminPassword} onChange={(e) => handleInputChange("adminPassword", e.target.value)} />
                    <i className="fa-solid fa-lock"></i>
                  </div>
                  <button type="submit" disabled={loading} className="mt-6 w-full bg-custom-gray hover:bg-custom-gray-light font-semibold py-3 rounded-none shadow-custom-gray animate-item transition-colors duration-300 flex justify-center items-center backdrop-blur-md" style={{ "--i": 3 } as React.CSSProperties}>
                    {loading && loginRole === "admin" ? <Loader2 className="h-5 w-5 animate-spin" /> : "Login as Admin"}
                  </button>
                  <p className="text-gray-400 text-xs mt-4 text-center w-full relative z-20 animate-item" style={{ "--i": 4 } as React.CSSProperties}>
                    <span onClick={() => setIsAdminMode(false)} className="text-gray-400 hover:text-white hover:underline cursor-pointer transition-colors">&larr; Student Login</span>
                  </p>
                </form>
              </div>
              <div className="content welcome-text-right flex flex-col justify-center h-full">
                <h2 className="text-5xl font-bold text-white tracking-widest uppercase leading-tight drop-shadow-[0_4px_4px_rgba(0,0,0,0.6)] animate-item" style={{ "--i": 0 } as React.CSSProperties}>Welcome<br/>STUDENT!</h2>
              </div>
            </div>

          </div>

          {/* ================= BACK FACE (SIGN UP - FULL WIDTH) ================= */}
          <div className="glass-panel card-back">
            
            {/* Absolute Back to Login Button positioned over the glass */}
            <button 
              type="button"
              onClick={() => { setIsFlipped(false); setSignupStep(1); }} 
              className="absolute top-8 left-8 flex items-center gap-2 text-[#9ca3af] hover:text-white transition-all z-50 group"
            >
              <div className="w-8 h-8 rounded-full border border-[#9ca3af] flex items-center justify-center group-hover:border-white transition-all backdrop-blur-sm">
                <ArrowLeft className="h-3.5 w-3.5" />
              </div>
              <span className="text-sm font-medium drop-shadow-md">Back to Login</span>
            </button>

            <div className="w-full h-full flex flex-col items-center justify-center px-12">
              <h2 className="text-3xl font-bold text-white mb-6 tracking-wide drop-shadow-md">Student Registration</h2>
              
              <div className="flex justify-center gap-4 mb-10 w-full max-w-[400px]">
                {[1, 2, 3].map(step => (
                  <div key={step} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${signupStep >= step ? 'bg-[#9ca3af]' : 'bg-[rgba(255,255,255,0.1)]'}`} />
                ))}
              </div>
              
              <form className="w-full max-w-[400px] relative h-[280px]" onSubmit={handleSignupSubmit}>
                
                {/* STEP 1 */}
                <div className={`absolute inset-0 w-full flex flex-col justify-center transition-all duration-500 ${signupStep === 1 ? 'opacity-100 translate-x-0 pointer-events-auto' : 'opacity-0 -translate-x-10 pointer-events-none'}`}>
                  <div className="back-form-input-wrapper">
                    <input type="text" placeholder="Full Name" className="custom-input" required={signupStep === 1} value={formData.name} onChange={(e) => handleInputChange("name", e.target.value)} />
                    <i className="fa-solid fa-id-card"></i>
                  </div>
                  <div className="back-form-input-wrapper mt-4">
                    <input type="email" placeholder="Email Address" className="custom-input" required={signupStep === 1} value={formData.email} onChange={(e) => handleInputChange("email", e.target.value)} />
                    <i className="fa-solid fa-envelope"></i>
                  </div>
                  <button type="button" onClick={handleNextStep} className="mt-8 w-full bg-custom-gray hover:bg-custom-gray-light font-semibold py-3 rounded-none shadow-custom-gray transition-colors duration-300 backdrop-blur-md">
                    Next &rarr;
                  </button>
                </div>

                {/* STEP 2 */}
                <div className={`absolute inset-0 w-full flex flex-col justify-center transition-all duration-500 ${signupStep === 2 ? 'opacity-100 translate-x-0 pointer-events-auto' : 'opacity-0 translate-x-10 pointer-events-none'}`}>
                  <div className="back-form-input-wrapper">
                    <input type="text" placeholder="Roll Number (23881A...)" className="custom-input uppercase" required={signupStep === 2} value={formData.rollNumber} onChange={(e) => handleInputChange("rollNumber", e.target.value.toUpperCase())} />
                    <i className="fa-solid fa-hashtag"></i>
                  </div>
                  <div className="back-form-input-wrapper mt-4">
                    <input type="text" placeholder="Mobile Number" className="custom-input" required={signupStep === 2} maxLength={10} value={formData.mobileNumber} onChange={(e) => handleInputChange("mobileNumber", e.target.value.replace(/\D/g, ""))} />
                    <i className="fa-solid fa-phone"></i>
                  </div>
                  <div className="flex gap-4 mt-8">
                    <button type="button" onClick={handlePrevStep} className="w-1/3 bg-transparent border border-[rgba(255,255,255,0.2)] text-gray-300 hover:text-white py-3 rounded-none transition-colors font-medium backdrop-blur-sm">
                      Back
                    </button>
                    <button type="button" onClick={handleNextStep} className="w-2/3 bg-custom-gray hover:bg-custom-gray-light font-semibold py-3 rounded-none shadow-custom-gray transition-colors backdrop-blur-md">
                      Next &rarr;
                    </button>
                  </div>
                </div>

                {/* STEP 3 */}
                <div className={`absolute inset-0 w-full flex flex-col justify-center transition-all duration-500 ${signupStep === 3 ? 'opacity-100 translate-x-0 pointer-events-auto' : 'opacity-0 translate-x-10 pointer-events-none'}`}>
                  <div className="back-form-input-wrapper mb-4">
                    <input type="text" placeholder="College Name" className="custom-input" required={signupStep === 3} value={formData.collegeName} onChange={(e) => handleInputChange("collegeName", e.target.value)} />
                    <i className="fa-solid fa-building-columns"></i>
                  </div>
                  <div className="back-form-input-wrapper mb-4">
                    <input type="password" placeholder="Create Password" className="custom-input" required={signupStep === 3} value={formData.password} onChange={(e) => handleInputChange("password", e.target.value)} />
                    <i className="fa-solid fa-lock"></i>
                  </div>
                  <div className="back-form-input-wrapper mb-2">
                    <input type="password" placeholder="Confirm Password" className="custom-input" required={signupStep === 3} value={formData.confirmPassword} onChange={(e) => handleInputChange("confirmPassword", e.target.value)} />
                    <i className="fa-solid fa-shield-check"></i>
                  </div>
                  <div className="flex gap-4 mt-8">
                    <button type="button" onClick={handlePrevStep} className="w-1/3 bg-transparent border border-[rgba(255,255,255,0.2)] text-gray-300 hover:text-white py-3 rounded-none transition-colors font-medium backdrop-blur-sm">
                      Back
                    </button>
                    <button type="submit" disabled={otpLoading} className="w-2/3 bg-custom-gray hover:bg-custom-gray-light font-semibold py-3 rounded-none shadow-custom-gray transition-colors flex justify-center items-center backdrop-blur-md">
                      {otpLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send OTP"}
                    </button>
                  </div>
                </div>

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}