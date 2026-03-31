import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Mail, Phone, Award, Briefcase, LogOut, Loader2, Pencil, Save, X } from "lucide-react";
import { toast } from "sonner";
import { getCurrentUserProfile, updateCurrentUserProfile } from "../api/api.js"; 

// ==================== BACKGROUND & PARTICLES ====================
const BACKGROUND_IMAGE_URL = "/profile.jpg"; 

function Background() {
  return (
    <>
      <div 
        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${BACKGROUND_IMAGE_URL}')` }}
      />
      <div className="fixed inset-0 z-[-1] bg-black/40" />
    </>
  );
}

function Particles() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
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
      <style>{`
        @keyframes float { 
          0% { transform: translateY(0px) translateX(0px); opacity: 0; } 
          50% { opacity: 1; } 
          100% { transform: translateY(-100px) translateX(50px); opacity: 0; } 
        }
      `}</style>
    </div>
  );
}

const LoadingSpinner = () => (
    <div className="min-h-screen relative flex flex-col items-center justify-center font-[Poppins] overflow-hidden">
        <Background />
        <Particles />
        <div className="relative z-10 flex flex-col items-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#9ca3af] mb-4 drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]" />
          <p className="text-[#9ca3af] tracking-widest uppercase text-sm font-medium">Loading Profile Data...</p>
        </div>
    </div>
);

// Shared styles
const glassButtonClasses = "bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] text-white hover:bg-[rgba(255,255,255,0.15)] backdrop-blur-md transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)] rounded-lg";
const monochromeGlassButton = "bg-[rgba(156,163,175,0.1)] border border-[rgba(156,163,175,0.3)] text-[#9ca3af] hover:text-white hover:bg-[rgba(156,163,175,0.2)] backdrop-blur-md rounded-lg transition-all";

export default function Profile() {
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Edit Mode States
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [saving, setSaving] = useState(false);

  const fetchProfile = async () => {
    try {
      const { data } = await getCurrentUserProfile();
      setProfileData(data);
    } catch (error) {
      toast.error("Failed to load profile. Please log in again.");
      localStorage.removeItem('token'); 
      window.location.href = "/"; 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    toast.success("Logged out successfully!");
    window.location.href = "/";
  };

  const startEditing = () => {
    setFormData({
      name: profileData.name || "",
      mobileNumber: profileData.mobileNumber || "",
      rollNumber: profileData.rollNumber || "",
      branch: profileData.branch || "",
      year: profileData.year || "",
      semester: profileData.semester || "",
      cgpa: profileData.cgpa || "",
      skills: profileData.skills ? profileData.skills.join(", ") : "",
      internships: profileData.internships ? profileData.internships.join(", ") : "",
      achievements: profileData.achievements ? profileData.achievements.join(", ") : "",
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Convert comma-separated strings back to arrays for the backend
      const payload = {
        ...formData,
        skills: formData.skills.split(",").map((s: string) => s.trim()).filter(Boolean),
        internships: formData.internships.split(",").map((s: string) => s.trim()).filter(Boolean),
        achievements: formData.achievements.split(",").map((s: string) => s.trim()).filter(Boolean),
      };

      await updateCurrentUserProfile(payload);
      toast.success("Profile updated successfully!");
      setIsEditing(false);
      fetchProfile(); // Refresh the data to show the new saved state
    } catch (error) {
      toast.error("Failed to save profile updates.");
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "selected": return "bg-[rgba(34,197,94,0.1)] text-green-400 border-[rgba(34,197,94,0.3)] shadow-[0_0_10px_rgba(34,197,94,0.1)]";
      case "under_review": return "bg-[rgba(234,179,8,0.1)] text-yellow-400 border-[rgba(234,179,8,0.3)] shadow-[0_0_10px_rgba(234,179,8,0.1)]";
      case "interview_scheduled": return "bg-[rgba(56,189,248,0.1)] text-sky-400 border-[rgba(56,189,248,0.3)] shadow-[0_0_10px_rgba(56,189,248,0.1)]";
      case "rejected": return "bg-[rgba(239,68,68,0.1)] text-red-400 border-[rgba(239,68,68,0.3)] shadow-[0_0_10px_rgba(239,68,68,0.1)]";
      default: return "bg-[rgba(156,163,175,0.1)] text-[#9ca3af] border-[#9ca3af] shadow-[0_0_10px_rgba(156,163,175,0.1)]";
    }
  };
  
  const formatStatus = (status: string) => {
    return status?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  if (loading) return <LoadingSpinner />;

  if (!profileData) {
    return (
      <div className="min-h-screen relative flex items-center justify-center font-[Poppins] text-white">
        <Background />
        <div className="relative z-10">Error loading profile data. Please log in again.</div>
      </div>
    );
  }
  
  const { name, email, rollNumber, mobileNumber, branch, year, semester, cgpa, skills = [], achievements = [], internships = [], applications = [] } = profileData;

  const glassCardClasses = "bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-[0_0_40px_rgba(0,0,0,0.5)] text-white rounded-2xl";
  const inputClasses = "bg-[rgba(255,255,255,0.05)] border-[#9ca3af] text-white mt-1";

  return (
    <div className="min-h-screen relative font-[Poppins] text-white overflow-x-hidden pb-12">
      <Background />
      <Particles />

      <div className="relative z-10 p-8 max-w-7xl mx-auto">
        
        {/* Header - Buttons on Left */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 bg-[rgba(10,10,10,0.2)] p-6 rounded-2xl border border-[rgba(255,255,255,0.05)] backdrop-blur-md">
          <div className="flex gap-4">
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/home'} 
              className={monochromeGlassButton}
            >
              Back to Home
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleLogout}
              className="bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.4)] text-red-400 hover:text-white hover:bg-red-500 backdrop-blur-md rounded-lg transition-all"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
          <h1 className="text-3xl font-black tracking-widest text-white drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]">
            WAVE 3.0
          </h1>
        </header>
        
        {/* Title Area */}
        <div className="text-center mb-14">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-3 drop-shadow-md">Student Profile</h1>
          <p className="text-lg text-[#9ca3af] font-light tracking-wide">Your dynamic academic and professional information</p>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column (Wider) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Personal & Academic Info Card */}
            <Card className={glassCardClasses}>
              <CardHeader className="border-b border-[rgba(255,255,255,0.05)] pb-6 flex flex-row items-center justify-between">
                <CardTitle className="flex items-center text-xl font-semibold tracking-wide">
                  <div className="w-10 h-10 rounded-full bg-[rgba(156,163,175,0.1)] border border-[#9ca3af] flex items-center justify-center mr-4 shadow-[0_0_15px_rgba(156,163,175,0.2)]">
                    <User className="h-5 w-5 text-[#9ca3af]" />
                  </div>
                  Personal & Academic Info
                </CardTitle>
                
                {/* EDIT BUTTONS */}
                {!isEditing ? (
                  <Button onClick={startEditing} size="sm" className={monochromeGlassButton}>
                    <Pencil className="h-4 w-4 mr-2" /> Edit Profile
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => setIsEditing(false)} 
                      size="sm" 
                      variant="ghost" 
                      className="text-[#9ca3af] hover:text-white hover:bg-[rgba(156,163,175,0.1)] rounded-lg transition-all"
                    >
                      <X className="h-4 w-4 mr-1" /> Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving} size="sm" className={glassButtonClasses}>
                      {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />} Save
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] mb-1 font-medium">Full Name</p>
                  {isEditing ? <Input className={inputClasses} value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} /> : <p className="text-lg">{name}</p>}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] mb-1 font-medium">Roll Number</p>
                  {isEditing ? <Input className={inputClasses} value={formData.rollNumber} onChange={(e) => setFormData({...formData, rollNumber: e.target.value})} /> : <p className="text-lg font-mono">{rollNumber}</p>}
                </div>
                <div className="col-span-1 md:col-span-2 flex items-center bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.05)] rounded-xl p-4">
                  <Mail className="mr-4 h-5 w-5 text-[#9ca3af]" />
                  <span className="text-base">{email}</span>
                </div>
                <div className="flex items-center bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.05)] rounded-xl p-4">
                  <Phone className="mr-4 h-5 w-5 text-[#9ca3af]" />
                  {isEditing ? (
                    <Input className="bg-transparent border-none text-white focus-visible:ring-0 px-0 h-auto" placeholder="+919876543210" value={formData.mobileNumber} onChange={(e) => setFormData({...formData, mobileNumber: e.target.value})} />
                  ) : (
                    <span className="text-base">{mobileNumber || 'Not provided'}</span>
                  )}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] mb-1 font-medium">Branch</p>
                  {isEditing ? <Input className={inputClasses} value={formData.branch} onChange={(e) => setFormData({...formData, branch: e.target.value})} /> : <p className="text-lg">{branch || 'Not provided'}</p>}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] mb-1 font-medium">Year</p>
                  {isEditing ? <Input type="number" className={inputClasses} value={formData.year} onChange={(e) => setFormData({...formData, year: e.target.value})} /> : <p className="text-lg">{year ? `${year} Year` : 'Not provided'}</p>}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] mb-1 font-medium">Semester</p>
                  {isEditing ? <Input type="number" className={inputClasses} value={formData.semester} onChange={(e) => setFormData({...formData, semester: e.target.value})} /> : <p className="text-lg">{semester ? `${semester}th Semester` : 'Not provided'}</p>}
                </div>
                <div className="col-span-1 md:col-span-2 p-4 rounded-xl border border-[#9ca3af] bg-[rgba(156,163,175,0.05)] flex items-center justify-between shadow-[0_0_20px_rgba(156,163,175,0.1)]">
                  <p className="text-sm uppercase tracking-widest text-[#9ca3af] font-medium">Overall CGPA</p>
                  {isEditing ? (
                    <Input type="number" step="0.1" className={`${inputClasses} w-24 text-right`} value={formData.cgpa} onChange={(e) => setFormData({...formData, cgpa: e.target.value})} />
                  ) : (
                    <p className="font-bold text-2xl text-white">{cgpa ? `${cgpa} / 10` : 'N/A'}</p>
                  )}
                </div>
              </CardContent>
            </Card>
            
            {/* Skills & Achievements Card */}
            <Card className={glassCardClasses}>
               <CardHeader className="border-b border-[rgba(255,255,255,0.05)] pb-6">
                <CardTitle className="flex items-center text-xl font-semibold tracking-wide">
                  <div className="w-10 h-10 rounded-full bg-[rgba(156,163,175,0.1)] border border-[#9ca3af] flex items-center justify-center mr-4 shadow-[0_0_15px_rgba(156,163,175,0.2)]">
                    <Award className="h-5 w-5 text-[#9ca3af]" />
                  </div>
                  Skills & Achievements
                </CardTitle>
               </CardHeader>
               <CardContent className="pt-6 space-y-8">
                  <div>
                    <h4 className="text-sm uppercase tracking-widest text-[#9ca3af] mb-4 font-medium">Technical Skills {isEditing && "(Comma Separated)"}</h4>
                    {isEditing ? (
                      <Textarea className={inputClasses} value={formData.skills} onChange={(e) => setFormData({...formData, skills: e.target.value})} />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {skills && skills.length > 0 ? skills.map((skill: string) => (
                          <Badge key={skill} className="bg-[rgba(156,163,175,0.1)] hover:bg-[rgba(156,163,175,0.2)] text-white border border-[rgba(156,163,175,0.3)] px-3 py-1 text-sm transition-colors">
                            {skill}
                          </Badge>
                        )) : <p className="text-gray-400 italic">No skills added yet.</p>}
                      </div>
                    )}
                  </div>
                  
                  <div className="w-full h-px bg-[rgba(255,255,255,0.05)]" />

                  <div>
                    <h4 className="text-sm uppercase tracking-widest text-[#9ca3af] mb-4 font-medium">Internships {isEditing && "(Comma Separated)"}</h4>
                    {isEditing ? (
                      <Textarea className={inputClasses} value={formData.internships} onChange={(e) => setFormData({...formData, internships: e.target.value})} />
                    ) : (
                      internships && internships.length > 0 ? (
                        <ul className="space-y-3">
                          {internships.map((intern: string, idx: number) => (
                            <li key={idx} className="flex items-start">
                              <span className="h-2 w-2 mt-2 rounded-full bg-[#9ca3af] mr-3 flex-shrink-0 shadow-[0_0_5px_#9ca3af]" />
                              <span className="text-gray-200 leading-relaxed">{intern}</span>
                            </li>
                          ))}
                        </ul>
                      ) : <p className="text-gray-400 italic">No internships added yet.</p>
                    )}
                  </div>

                  <div className="w-full h-px bg-[rgba(255,255,255,0.05)]" />

                  <div>
                    <h4 className="text-sm uppercase tracking-widest text-[#9ca3af] mb-4 font-medium">Achievements {isEditing && "(Comma Separated)"}</h4>
                    {isEditing ? (
                      <Textarea className={inputClasses} value={formData.achievements} onChange={(e) => setFormData({...formData, achievements: e.target.value})} />
                    ) : (
                      achievements && achievements.length > 0 ? (
                        <ul className="space-y-3">
                          {achievements.map((ach: string, idx: number) => (
                            <li key={idx} className="flex items-start">
                              <span className="h-2 w-2 mt-2 rounded-full bg-yellow-400/70 mr-3 flex-shrink-0 shadow-[0_0_5px_rgba(250,204,21,0.5)]" />
                              <span className="text-gray-200 leading-relaxed">{ach}</span>
                            </li>
                          ))}
                        </ul>
                      ) : <p className="text-gray-400 italic">No achievements added yet.</p>
                    )}
                  </div>
               </CardContent>
            </Card>
          </div>
          
          {/* Right Column: Stats and Applications */}
          <div className="space-y-8">
              
              {/* Stats Card */}
              <Card className={glassCardClasses}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm uppercase tracking-widest text-[#9ca3af] font-medium text-center">Quick Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center pt-4">
                      <p className="text-6xl font-black text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] mb-2">
                        {applications.length}
                      </p>
                      <p className="text-sm text-gray-400">Total Applications Submitted</p>
                  </CardContent>
              </Card>

              {/* Recent Applications Card */}
              <Card className={`${glassCardClasses} flex flex-col h-[calc(100%-180px)] min-h-[400px]`}>
                <CardHeader className="border-b border-[rgba(255,255,255,0.05)] pb-6">
                  <CardTitle className="flex items-center text-xl font-semibold tracking-wide">
                    <Briefcase className="mr-3 h-5 w-5 text-[#9ca3af]" /> 
                    Recent Applications
                  </CardTitle>
                  <CardDescription className="text-gray-400 mt-2">Your latest application statuses</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4 flex-1 overflow-y-auto">
                  {applications && applications.length > 0 ? applications.slice(0, 4).map((app: any) => (
                    <div key={app._id} className="p-4 bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.05)] rounded-xl transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-bold text-white text-base">{app.job.company}</h4>
                          <p className="text-sm text-[#9ca3af] font-medium mt-0.5">{app.job.title}</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-end mt-4">
                        <p className="text-[10px] text-gray-500 font-mono">ID: {app.token}</p>
                        <Badge variant="outline" className={`${getStatusColor(app.status)} backdrop-blur-sm px-3 py-1 font-medium tracking-wide`}>
                          {formatStatus(app.status)}
                        </Badge>
                      </div>
                    </div>
                  )) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-6 border border-dashed border-[rgba(255,255,255,0.1)] rounded-xl">
                      <Briefcase className="h-10 w-10 text-gray-600 mb-3" />
                      <p className="text-gray-400">You haven't submitted any applications yet.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

          </div>
        </div>
      </div>
    </div>
  );
}