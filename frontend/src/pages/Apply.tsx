import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, GraduationCap, Briefcase, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";
import { submitApplication, getCurrentUserProfile, updateCurrentUserProfile } from "@/api/api";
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
          <p className="text-[#9ca3af] tracking-widest uppercase text-sm font-medium">Processing Application...</p>
        </div>
    </div>
);

// ==================== SHARED STYLES ====================
const glassCardClasses = "bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-[0_0_40px_rgba(0,0,0,0.5)] text-white rounded-2xl";
const inputClasses = "bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-white focus-visible:ring-offset-0 focus-visible:ring-1 focus-visible:ring-[#9ca3af]";
const labelClasses = "text-sm tracking-wide text-[#9ca3af] mb-1.5 block";

export default function Apply() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');

  const [formData, setFormData] = useState({
    year: "", semester: "", branch: "", cgpa: "", backlogs: "",
    internships: "", sectorInterest: "", skills: "",
    achievements: "", whyCompany: ""
  });

  // Pre-fill form with existing profile data
  useEffect(() => {
    const fetchProfileData = async () => {
        try {
            const { data } = await getCurrentUserProfile();
            setFormData(prev => ({
                ...prev,
                year: data.year || "",
                semester: data.semester || "",
                branch: data.branch || "",
                cgpa: data.cgpa || "",
                backlogs: data.backlogs || "",
                internships: Array.isArray(data.internships) ? data.internships.join(', ') : (data.internshipDetails || ""),
                sectorInterest: data.sectorInterest || "",
                skills: Array.isArray(data.skills) ? data.skills.join(', ') : "",
                achievements: Array.isArray(data.achievements) ? data.achievements.join(', ') : "",
            }));
        } catch (error) {
            console.error("Could not pre-fill profile data", error);
        }
    };
    fetchProfileData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Convert numeric fields from string to number
    const numericCgpa = parseFloat(formData.cgpa);
    const numericBacklogs = parseInt(formData.backlogs, 10);
    const numericYear = parseInt(formData.year, 10);
    const numericSemester = parseInt(formData.semester, 10);

    // Validation for numeric fields
    if (isNaN(numericCgpa) || isNaN(numericBacklogs) || isNaN(numericYear) || isNaN(numericSemester)) {
        toast.error("Please enter valid numbers for Year, Semester, CGPA, and Backlogs.");
        return;
    }
    if (numericCgpa < 0 || numericCgpa > 10) {
      toast.error("CGPA must be between 0 and 10.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Data payload formatting
      const payload = {
        ...formData,
        year: numericYear,
        semester: numericSemester,
        cgpa: numericCgpa,
        backlogs: numericBacklogs,
        internships: formData.internships.split(',').map(i => i.trim()).filter(Boolean),
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
        achievements: formData.achievements.split(',').map(a => a.trim()).filter(Boolean),
      };

      if (!jobId) {
        // SCENARIO 1: No Job ID. Just save the profile data!
        await updateCurrentUserProfile(payload);
        toast.success("Changes saved!");
      } else {
        // SCENARIO 2: Job ID exists. Submit the application!
        const applicationPayload = { ...payload, jobId };
        const { data } = await submitApplication(applicationPayload);
        toast.success(`Application saved successfully! Your token: ${data.token}`);
        
        // Redirect to status page after applying
        setTimeout(() => {
          window.location.href = `/status?token=${data.token}`;
        }, 1500); // Small delay so they can read the toast
      }
      
    } catch (error: any) {
      const message = error.response?.data?.message || "Server error while saving.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (isSubmitting) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen relative font-[Poppins] text-white overflow-x-hidden pb-12">
      <Background />
      <Particles />

      <div className="relative z-10 p-8 max-w-5xl mx-auto">
        
        {/* Header - Back Button on Left */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 bg-[rgba(10,10,10,0.2)] p-6 rounded-2xl border border-[rgba(255,255,255,0.05)] backdrop-blur-md">
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/home'} 
              className="bg-[rgba(156,163,175,0.1)] border border-[#9ca3af] text-[#9ca3af] hover:text-white hover:bg-[rgba(156,163,175,0.2)] backdrop-blur-md rounded-lg transition-all"
            >
                back
            </Button>

            <div className="text-right">
              <h1 className="text-3xl font-black tracking-widest text-white drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]">
                WAVE 3.0
              </h1>
              <p className="text-[#9ca3af] tracking-wide font-light text-sm mt-1">Placement Portal</p>
            </div>
        </header>

        {/* Title Area */}
        <div className="text-center mb-14">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4 drop-shadow-md">Campus Placement</h1>
          <p className="text-lg text-[#9ca3af] font-light tracking-wide">Complete or update your profile to apply for opportunities</p>
          {jobId && <p className="text-sm font-medium text-cyan-400 mt-3 tracking-widest uppercase">Applying for a specific position</p>}
        </div>

        <Card className={`${glassCardClasses} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
          <CardHeader className="border-b border-[rgba(255,255,255,0.05)] pb-6 mb-6">
            <CardTitle className="text-3xl text-center flex items-center justify-center font-semibold tracking-wide">
              <div className="w-12 h-12 rounded-full bg-[rgba(156,163,175,0.1)] border border-[#9ca3af] flex items-center justify-center mr-4 shadow-[0_0_15px_rgba(156,163,175,0.2)]">
                <User className="h-6 w-6 text-[#9ca3af]"/>
              </div>
              Student Details Form
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-10">
              
              {/* Academic Info */}
              <div className="space-y-6">
                  <h3 className="text-xl font-semibold flex items-center text-white border-b border-[rgba(255,255,255,0.05)] pb-3">
                    <GraduationCap className="mr-3 h-5 w-5 text-[#9ca3af]" /> Academic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <Label className={labelClasses}>Current Year</Label>
                        <Input type="number" placeholder="e.g., 4" required value={formData.year} onChange={(e) => handleInputChange("year", e.target.value)} className={inputClasses} />
                      </div>
                      <div>
                        <Label className={labelClasses}>Current Semester</Label>
                        <Input type="number" placeholder="e.g., 8" required value={formData.semester} onChange={(e) => handleInputChange("semester", e.target.value)} className={inputClasses} />
                      </div>
                      <div>
                        <Label className={labelClasses}>Branch</Label>
                        <Input placeholder="e.g., Computer Science" required value={formData.branch} onChange={(e) => handleInputChange("branch", e.target.value)} className={inputClasses} />
                      </div>
                      <div>
                        <Label className={labelClasses}>Current CGPA</Label>
                        <Input type="number" step="0.01" min="0" max="10" placeholder="e.g., 8.5" required value={formData.cgpa} onChange={(e) => handleInputChange("cgpa", e.target.value)} className={inputClasses} />
                      </div>
                      <div>
                        <Label className={labelClasses}>Number of Backlogs</Label>
                        <Input type="number" min="0" placeholder="e.g., 0" required value={formData.backlogs} onChange={(e) => handleInputChange("backlogs", e.target.value)} className={inputClasses} />
                      </div>
                  </div>
              </div>
              
               {/* Experience & Interests */}
              <div className="space-y-6">
                  <h3 className="text-xl font-semibold flex items-center text-white border-b border-[rgba(255,255,255,0.05)] pb-3">
                    <Briefcase className="mr-3 h-5 w-5 text-[#9ca3af]" /> Experience & Interests
                  </h3>
                  <div>
                    <Label className={labelClasses}>Internships (comma-separated)</Label>
                    <Textarea placeholder="Google - SWE Intern - 3 months..." value={formData.internships} onChange={(e) => handleInputChange("internships", e.target.value)} className={`${inputClasses} min-h-[80px]`} />
                  </div>
                   <div>
                      <Label className={labelClasses}>Sector of Interest</Label>
                      <Select onValueChange={(value) => handleInputChange("sectorInterest", value)} value={formData.sectorInterest}>
                          <SelectTrigger className={inputClasses}><SelectValue placeholder="Select your preferred sector" /></SelectTrigger>
                          <SelectContent className="bg-gray-900 border-gray-700 text-white">
                             <SelectItem value="software">Software Development</SelectItem>
                             <SelectItem value="data-science">Data Science & Analytics</SelectItem>
                             <SelectItem value="ai-ml">Artificial Intelligence & ML</SelectItem>
                             <SelectItem value="cybersecurity">Cybersecurity</SelectItem>
                             <SelectItem value="cloud">Cloud Computing</SelectItem>
                          </SelectContent>
                      </Select>
                   </div>
                  <div>
                    <Label className={labelClasses}>Technical Skills (comma-separated)</Label>
                    <Textarea placeholder="React, Python, Java..." required value={formData.skills} onChange={(e) => handleInputChange("skills", e.target.value)} className={`${inputClasses} min-h-[80px]`} />
                  </div>
                  <div>
                    <Label className={labelClasses}>Achievements & Certifications (comma-separated)</Label>
                    <Textarea placeholder="Hackathon wins, certifications..." value={formData.achievements} onChange={(e) => handleInputChange("achievements", e.target.value)} className={`${inputClasses} min-h-[80px]`} />
                  </div>
                  {jobId && (
                    <div>
                      <Label className={labelClasses}>Why are you interested in this position?</Label>
                      <Textarea placeholder="Explain your motivation..." required value={formData.whyCompany} onChange={(e) => handleInputChange("whyCompany", e.target.value)} className={`${inputClasses} min-h-[100px]`} />
                    </div>
                  )}
              </div>
              
              <div className="text-center pt-8 border-t border-[rgba(255,255,255,0.05)]">
                <Button 
                  type="submit" 
                  size="lg"
                  disabled={isSubmitting}
                  className="bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] text-white hover:bg-[rgba(255,255,255,0.2)] backdrop-blur-md transition-all px-12 py-6 text-lg rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.1)] w-full sm:w-auto"
                >
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2" />}
                  Save
                </Button>
              </div>

            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}