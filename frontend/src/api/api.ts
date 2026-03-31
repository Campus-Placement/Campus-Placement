import axios, { AxiosInstance, AxiosResponse } from 'axios';

// Create an Axios instance that points to your backend server
const API: AxiosInstance = axios.create({ baseURL: 'http://localhost:5001/api' });

// This special function (interceptor) adds the authentication token
// to every single request you make, so the backend knows you are logged in.
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    // Ensure headers object exists before assigning to it
    if (req.headers) {
      req.headers.Authorization = `Bearer ${token}`;
    }
  }
  return req;
});

// Define types for your form data for better safety
interface AuthFormData {
  email?: string;
  password?: string;
  // Add other fields from your registration form if needed
  name?: string; 
}

interface ApplicationFormData {
  jobId: string;
  year: number;
  semester: number;
  branch: string;
  cgpa: number;
  backlogs: number;
  internships: string[];
  sectorInterest: string;
  skills: string[];
  achievements: string[];
  whyCompany: string;
}

// --- AUTH ROUTES ---
// We specify the function expects AuthFormData and will return a Promise containing an AxiosResponse
export const signIn = (formData: AuthFormData): Promise<AxiosResponse> => API.post('/auth/login', formData);
export const signUp = (formData: AuthFormData): Promise<AxiosResponse> => API.post('/auth/register', formData);

// --- NEWS ROUTES ---
export const getNews = (): Promise<AxiosResponse> => API.get('/news');
export const getJobs = (): Promise<AxiosResponse> => API.get('/jobs');

// --- APPLICATIONS ROUTES ---
export const submitApplication = (formData: ApplicationFormData): Promise<AxiosResponse> => API.post('/applications', formData);
export const getApplicationByToken = (token: string): Promise<AxiosResponse> => API.get(`/applications/token/${token}`);

// --- USER PROFILE ROUTE ---
export const getCurrentUserProfile = (): Promise<AxiosResponse> => API.get('/users/profile');
export const updateCurrentUserProfile = (data: any): Promise<AxiosResponse> => API.put('/users/profile', data);

// --- RESUME ROUTES ---
export interface ExtractedSkills {
  skills: string[];
  jobTitle: string;
  experienceLevel: string;
}

export interface GeneratedResumeData {
  name: string;
  email: string;
  phone: string;
  summary: string;
  skills: string[];
  experience: { company: string; role: string; duration: string; points: string[] }[];
  education: { institution: string; degree: string; year: string; cgpa?: string }[];
  achievements: string[];
  resumeScore: number;
  missingSkills: string[];
  suggestions: string[];
}

export const extractSkillsFromJD = (jobDescription: string): Promise<AxiosResponse<ExtractedSkills>> =>
  API.post('/resume/extract-skills', { jobDescription });

export const parseResumeFile = (formData: FormData): Promise<AxiosResponse<{ resumeText: string }>> =>
  API.post('/resume/parse-file', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const generateResumeV2 = (data: {
  selectedSkills: string[];
  jobDescription: string;
  resumeText: string;
}): Promise<AxiosResponse<GeneratedResumeData>> =>
  API.post('/resume/generate-resume', data);

export const generateResume = (formData: FormData): Promise<AxiosResponse> =>
  API.post('/resume/generate', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const downloadResume = (resumeData: object, format: 'pdf' | 'docx'): Promise<AxiosResponse> =>
  API.post('/resume/download', { resumeData, format }, { responseType: 'blob' });

// --- TEMPLATE SYSTEM ---
export interface TemplateInfo {
  id: string;
  name: string;
  description: string;
  category: 'standard' | 'latex';
}

export interface ResumeFormData {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string[];
  experience: { company: string; role: string; duration: string; points: string[] }[];
  projects: { title: string; description: string; technologies: string }[];
  education: { degree: string; university: string; year: string; cgpa: string }[];
  certifications: string[];
}

export interface TemplateResult {
  success: boolean;
  resumeData: ResumeFormData;
  templateCategory: string;
  templateId: string;
  resumeScore: number;
  missingSkills: string[];
  suggestions: string[];
}

export const getTemplates = (): Promise<AxiosResponse<{ standard: TemplateInfo[]; latex: TemplateInfo[] }>> =>
  API.get('/resume/templates');

export const improveContent = (resumeData: ResumeFormData, jobDescription?: string): Promise<AxiosResponse<ResumeFormData>> =>
  API.post('/resume/improve-content', { resumeData, jobDescription });

export const generateFromTemplate = (data: {
  templateCategory: string;
  templateId: string;
  resumeData: ResumeFormData;
  jobDescription?: string;
}): Promise<AxiosResponse<TemplateResult>> =>
  API.post('/resume/generate-from-template', data);

export const downloadTemplatePDF = (data: {
  templateCategory: string;
  templateId: string;
  resumeData: ResumeFormData;
  format: 'pdf' | 'docx';
}): Promise<AxiosResponse> =>
  API.post('/resume/download-template', data, { responseType: 'blob' });

// --- ADMIN ROUTES ---
// Jobs
export const adminGetJobs = (): Promise<AxiosResponse> => API.get('/admin/jobs');
export const adminCreateJob = (data: any): Promise<AxiosResponse> => API.post('/admin/jobs', data);
export const adminTriggerDeadlineEmails = (): Promise<AxiosResponse> => API.post('/admin/jobs/trigger-deadline-emails'); 
export const adminUpdateJob = (id: string, data: any): Promise<AxiosResponse> => API.put(`/admin/jobs/${id}`, data);
export const adminDeleteJob = (id: string): Promise<AxiosResponse> => API.delete(`/admin/jobs/${id}`);
export const adminUpdatePreparation = (id: string, data: any): Promise<AxiosResponse> => API.put(`/admin/jobs/${id}/preparation`, data);

// Applications
export const adminGetApplications = (params?: any): Promise<AxiosResponse> => API.get('/admin/applications', { params });
export const adminUpdateApplicationStatus = (id: string, status: string): Promise<AxiosResponse> =>
  API.put(`/admin/applications/${id}/status`, { status });

// Students
export const adminGetStudents = (search?: string): Promise<AxiosResponse> =>
  API.get('/admin/students', { params: search ? { search } : {} });
export const adminGetStudentDetail = (id: string): Promise<AxiosResponse> => API.get(`/admin/students/${id}`);
export const adminToggleStudentStatus = (id: string): Promise<AxiosResponse> => API.put(`/admin/students/${id}/toggle`);

// Analytics
export const adminGetAnalytics = (): Promise<AxiosResponse> => API.get('/admin/analytics');

// Admin registration (vardhaman.org emails only)
export const registerAdmin = (data: { name: string; email: string; password: string }): Promise<AxiosResponse> =>
  API.post('/auth/register-admin', data);

export const executeAdminMutation = (mutationData: any): Promise<AxiosResponse> => 
  API.post('/chatbot/admin-mutate', mutationData);

// --- ACHIEVEMENT ROUTES ---
export const createAchievement = (data: {
  title: string;
  description: string;
  achievementType: string;
  imageUrl?: string;
  tags?: string[];
}): Promise<AxiosResponse> => API.post('/achievements/create', data);

export const getAchievementFeed = (): Promise<AxiosResponse> => API.get('/achievements/feed');

export const toggleAchievementLike = (achievementId: string): Promise<AxiosResponse> =>
  API.post('/achievements/like', { achievementId });

export const addAchievementComment = (achievementId: string, text: string): Promise<AxiosResponse> =>
  API.post('/achievements/comment', { achievementId, text });

// --- CHATBOT ROUTES ---
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  action?: any;
  image?: string;
}

export interface ChatbotResponse {
  reply: string;
  intents: string[];
  timestamp: string;
  action?: any;
}

export interface UIContext {
  currentRoute?: string;
  pageTitle?: string;
}

export const sendChatbotMessage = (
  message: string,
  conversationHistory: { role: string; content: string }[],
  uiContext?: UIContext,
  image?: string
): Promise<AxiosResponse<ChatbotResponse>> =>
  API.post('/chatbot/message', { 
    message, 
    conversationHistory, 
    uiContext,
    image
  });