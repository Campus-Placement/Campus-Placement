import { useState, useRef } from "react"
import { Button } from "@/components/ui/enhanced-button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Upload, Download, FileText, Briefcase, Loader2, User, Award, GraduationCap, Target, AlertTriangle, TrendingUp, CheckCircle, Zap, LayoutTemplate } from "lucide-react"
import { toast } from "sonner"
import {
  extractSkillsFromJD,
  parseResumeFile,
  generateResumeV2,
  downloadTemplatePDF,
  type GeneratedResumeData,
} from "@/api/api"
import { SkillSelectionModal } from "./SkillSelectionModal"
import { TemplateSelectionModal, type TemplateOption } from "./TemplateSelectionModal"
import { ResumeBuilder } from "./ResumeBuilder"

// Shared Glass Styles
const glassCardClasses = "bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-[0_0_40px_rgba(0,0,0,0.5)] text-white rounded-2xl";
const inputClasses = "bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] text-white focus-visible:ring-offset-0 focus-visible:ring-1 focus-visible:ring-white";
const monochromeGlassButton = "bg-transparent border border-[rgba(255,255,255,0.3)] text-gray-200 hover:text-white hover:bg-[rgba(255,255,255,0.05)] backdrop-blur-md transition-all rounded-sm uppercase tracking-widest text-sm font-medium shadow-none";
const activeTabButton = "bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] text-white shadow-md backdrop-blur-md";
const inactiveTabButton = "text-[#9ca3af] hover:text-white transition-all";

// ==================== Score Ring ====================
function ScoreRing({ score }: { score: number }) {
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 75 ? "#22c55e" : score >= 50 ? "#eab308" : "#ef4444"

  return (
    <div className="relative w-32 h-32 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" opacity="1" />
        <circle cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.5s ease-out" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black text-white">{score}</span>
        <span className="text-[9px] text-[#9ca3af] font-semibold uppercase tracking-wider">Match Score</span>
      </div>
    </div>
  )
}

// ==================== Main Component ====================
export const ResumeUploadSection = () => {
  const [mode, setMode] = useState<"jd" | "template">("jd")

  if (mode === "template") {
    return (
      <div>
        <div className="flex justify-center mb-6">
          <div className="flex gap-2 bg-[rgba(10,10,10,0.5)] rounded-lg p-1 border border-[rgba(255,255,255,0.1)] backdrop-blur-md">
            <button onClick={() => setMode("jd")}
              className={`py-2 px-5 rounded-md text-sm font-semibold flex items-center gap-1.5 ${inactiveTabButton}`}>
              <Zap className="h-3.5 w-3.5" /> JD-Based Builder
            </button>
            <button onClick={() => setMode("template")}
              className={`py-2 px-5 rounded-md text-sm font-semibold flex items-center gap-1.5 ${activeTabButton}`}>
              <LayoutTemplate className="h-3.5 w-3.5" /> Template Builder
            </button>
          </div>
        </div>
        <ResumeBuilder />
      </div>
    )
  }

  return <JDBasedBuilder mode={mode} setMode={setMode} />
}

// ==================== JD-Based Builder ====================
const JDBasedBuilder = ({ mode, setMode }: { mode: string; setMode: (m: "jd" | "template") => void }) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [resumeText, setResumeText] = useState("")
  const [jobDescription, setJobDescription] = useState("")
  const [isExtracting, setIsExtracting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDownloading, setIsDownloading] = useState<'pdf' | 'docx' | null>(null)

  // Skill modal state
  const [showSkillModal, setShowSkillModal] = useState(false)
  const [extractedSkills, setExtractedSkills] = useState<string[]>([])
  const [jobTitle, setJobTitle] = useState("")
  const [experienceLevel, setExperienceLevel] = useState("")

  // Template modal state
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [pendingSkills, setPendingSkills] = useState<string[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateOption | null>(null)

  // Result
  const [result, setResult] = useState<GeneratedResumeData | null>(null)
  const [activeTab, setActiveTab] = useState<'resume' | 'analysis'>('resume')

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) { toast.error("File size must be under 10MB"); return }

    setUploadedFile(file)
    setResult(null)

    // Parse file to text immediately
    try {
      const formData = new FormData()
      formData.append("resume", file)
      const { data } = await parseResumeFile(formData)
      setResumeText(data.resumeText)
      toast.success(`${file.name} uploaded & parsed`)
    } catch {
      toast.error("Failed to parse resume file")
      setUploadedFile(null)
    }
  }

  const handleExtractSkills = async () => {
    if (!uploadedFile || !resumeText) { toast.error("Please upload your resume first"); return }
    if (!jobDescription.trim()) { toast.error("Please paste the job description"); return }

    setIsExtracting(true)
    try {
      const { data } = await extractSkillsFromJD(jobDescription)
      setExtractedSkills(data.skills || [])
      setJobTitle(data.jobTitle || "")
      setExperienceLevel(data.experienceLevel || "")
      setShowSkillModal(true)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to extract skills")
    } finally {
      setIsExtracting(false)
    }
  }

  const handleSkillsDone = (selectedSkills: string[]) => {
    setPendingSkills(selectedSkills)
    setShowSkillModal(false)
    setShowTemplateModal(true)
  }

  const handleTemplateSelect = async (template: TemplateOption) => {
    setSelectedTemplate(template)
    setShowTemplateModal(false)
    setIsGenerating(true)
    try {
      const { data } = await generateResumeV2({
        selectedSkills: pendingSkills,
        jobDescription,
        resumeText,
      })

      const ensureArray = (val: any): any[] => {
        if (Array.isArray(val)) return val;
        if (typeof val === 'string' && val.trim()) return val.split(',').map((s: string) => s.trim()).filter(Boolean);
        return [];
      };

      const normalized: GeneratedResumeData = {
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        summary: data.summary || '',
        skills: ensureArray(data.skills),
        experience: Array.isArray(data.experience) ? data.experience.map((exp: any) => ({
          company: exp.company || '',
          role: exp.role || '',
          duration: exp.duration || '',
          points: ensureArray(exp.points),
        })) : [],
        education: Array.isArray(data.education) ? data.education.map((edu: any) => ({
          institution: edu.institution || '',
          degree: edu.degree || '',
          year: edu.year || '',
          cgpa: edu.cgpa || '',
        })) : [],
        achievements: ensureArray(data.achievements),
        resumeScore: typeof data.resumeScore === 'number' ? data.resumeScore : parseInt(data.resumeScore) || 0,
        missingSkills: ensureArray(data.missingSkills),
        suggestions: ensureArray(data.suggestions),
      };

      setResult(normalized)
      setActiveTab('resume')
      toast.success(`Resume generated with "${template.name}" template!`)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to generate resume")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = async (format: 'pdf' | 'docx') => {
    if (!result) return
    setIsDownloading(format)
    try {
      const resumeData = {
        name: result.name || '',
        email: result.email || '',
        phone: result.phone || '',
        linkedin: '',
        github: '',
        summary: result.summary || '',
        skills: result.skills || [],
        experience: (result.experience || []).map(exp => ({
          company: exp.company || '',
          role: exp.role || '',
          duration: exp.duration || '',
          points: exp.points || [],
        })),
        projects: [] as { title: string; description: string; technologies: string }[],
        education: (result.education || []).map(edu => ({
          degree: edu.degree || '',
          university: edu.institution || '',
          year: edu.year || '',
          cgpa: edu.cgpa || '',
        })),
        certifications: result.achievements || [],
      }

      const template = selectedTemplate || { category: 'standard' as const, id: 'professional' }
      const response = await downloadTemplatePDF({
        templateCategory: template.category,
        templateId: template.id,
        resumeData,
        format,
      })
      const blob = new Blob([response.data], {
        type: format === 'pdf' ? 'application/pdf'
          : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `resume_${result.name?.replace(/\s+/g, '_') || 'generated'}.${format}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Downloaded as ${format.toUpperCase()}!`)
    } catch {
      toast.error("Download failed")
    } finally {
      setIsDownloading(null)
    }
  }

  return (
    <>
      <div className="flex justify-center mb-8">
        <div className="flex gap-2 bg-[rgba(10,10,10,0.5)] rounded-lg p-1 border border-[rgba(255,255,255,0.1)] backdrop-blur-md">
          <button onClick={() => setMode("jd")}
            className={`py-2 px-6 rounded-md text-sm font-semibold flex items-center gap-2 ${activeTabButton}`}>
            <Zap className="h-4 w-4" /> JD-Based Builder
          </button>
          <button onClick={() => setMode("template")}
            className={`py-2 px-6 rounded-md text-sm font-semibold flex items-center gap-2 ${inactiveTabButton}`}>
            <LayoutTemplate className="h-4 w-4" /> Template Builder
          </button>
        </div>
      </div>

      <SkillSelectionModal
        open={showSkillModal}
        onClose={() => setShowSkillModal(false)}
        extractedSkills={extractedSkills}
        jobTitle={jobTitle}
        experienceLevel={experienceLevel}
        onGenerate={handleSkillsDone}
        isGenerating={false}
      />

      <TemplateSelectionModal
        open={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        onSelect={handleTemplateSelect}
        skillCount={pendingSkills.length}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ==================== Left Side (Frosted Glass) ==================== */}
        <Card className={`${glassCardClasses} slide-in`}>
          <CardHeader className="text-center border-b border-[rgba(255,255,255,0.05)] pb-6 mb-2">
            <CardTitle className="text-2xl font-bold text-white flex items-center justify-center space-x-3">
              <FileText className="h-6 w-6 text-[#9ca3af]" />
              <span>AI Resume Builder</span>
            </CardTitle>
            <p className="text-sm text-[#9ca3af] mt-2">
              Upload resume → Paste JD → Select skills → Get optimized resume
            </p>
          </CardHeader>

          <CardContent className="space-y-6 pt-4">
            {/* File Upload */}
            <div>
              <Label className="text-sm font-bold text-white mb-3 block">Your Existing Resume</Label>
              <div
                className="border-2 border-dashed border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.02)] rounded-xl p-8 text-center hover:border-[rgba(255,255,255,0.5)] transition-all cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleFileSelect} className="hidden" />
                {!uploadedFile ? (
                  <div className="space-y-3">
                    <div className="w-16 h-16 rounded-full bg-[rgba(255,255,255,0.05)] flex items-center justify-center mx-auto mb-2">
                       <Upload className="h-8 w-8 text-white" />
                    </div>
                    <p className="text-sm text-gray-300 font-medium">Click to upload PDF, DOC, or DOCX</p>
                    <p className="text-xs text-[#9ca3af]">Max 10MB</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="text-emerald-400 font-bold text-base flex items-center justify-center gap-2">
                      <CheckCircle className="h-5 w-5" /> {uploadedFile.name}
                    </div>
                    <p className="text-xs text-[#9ca3af] cursor-pointer hover:text-white transition-colors">Click to change file</p>
                  </div>
                )}
              </div>
            </div>

            {/* Job Description */}
            <div>
              <Label className="text-sm font-bold text-white mb-3 flex items-center space-x-2">
                <Briefcase className="h-4 w-4 text-[#9ca3af]" />
                <span>Job Description</span>
              </Label>
              <Textarea
                placeholder="Paste the full job description here (role, requirements, responsibilities)..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className={`min-h-[180px] resize-none ${inputClasses} text-sm p-4`}
              />
            </div>

            {/* Extract Skills Button */}
            <Button
              className={`${monochromeGlassButton} w-full py-7 flex items-center justify-center`}
              onClick={handleExtractSkills}
              disabled={isExtracting || !uploadedFile || !jobDescription.trim()}
            >
              {isExtracting ? (
                <><Loader2 className="h-5 w-5 mr-3 animate-spin" /> Extracting Skills from JD...</>
              ) : (
                <><Zap className="h-5 w-5 mr-3 text-yellow-400" /> Extract Skills & Build Resume</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* ==================== Right Side (Frosted Glass) ==================== */}
        <div className="slide-in" style={{ animationDelay: '0.3s' }}>
          {result ? (
            <div className="space-y-6">
              {/* Tab Switcher */}
              <div className="flex gap-2 bg-[rgba(10,10,10,0.5)] rounded-lg p-1 border border-[rgba(255,255,255,0.1)] backdrop-blur-md">
                <button
                  onClick={() => setActiveTab('resume')}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all ${
                    activeTab === 'resume' ? activeTabButton : inactiveTabButton
                  }`}
                >
                  <FileText className="h-3.5 w-3.5 inline mr-2" />Optimized Resume
                </button>
                <button
                  onClick={() => setActiveTab('analysis')}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all ${
                    activeTab === 'analysis' ? activeTabButton : inactiveTabButton
                  }`}
                >
                  <Target className="h-3.5 w-3.5 inline mr-2" />Score & Suggestions
                </button>
              </div>

              {/* Resume Tab */}
              {activeTab === 'resume' && (
                <Card className={glassCardClasses}>
                  <CardHeader className="pb-4 border-b border-[rgba(255,255,255,0.05)]">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                        Generated Resume
                        {selectedTemplate && (
                          <Badge variant="outline" className="text-[10px] bg-[rgba(255,255,255,0.1)] text-white border-[rgba(255,255,255,0.2)] tracking-wider">
                            {selectedTemplate.name}
                          </Badge>
                        )}
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button className={`${monochromeGlassButton} px-3 py-1.5 text-xs h-auto`} onClick={() => handleDownload('pdf')} disabled={isDownloading !== null}>
                          {isDownloading === 'pdf' ? <Loader2 className="h-3 w-3 animate-spin mr-1.5" /> : <Download className="h-3 w-3 mr-1.5" />}
                          PDF
                        </Button>
                        <Button className={`${monochromeGlassButton} px-3 py-1.5 text-xs h-auto`} onClick={() => handleDownload('docx')} disabled={isDownloading !== null}>
                          {isDownloading === 'docx' ? <Loader2 className="h-3 w-3 animate-spin mr-1.5" /> : <Download className="h-3 w-3 mr-1.5" />}
                          DOCX
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6 max-h-[480px] overflow-y-auto pr-4 custom-scrollbar">
                    <div className="text-center pb-2">
                      <h3 className="text-2xl font-black text-white tracking-wide mb-1">{result.name}</h3>
                      <p className="text-sm text-[#9ca3af]">{result.email} | {result.phone}</p>
                    </div>
                    {result.summary && (
                      <div>
                        <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest border-b border-[rgba(255,255,255,0.1)] pb-1 flex items-center"><User className="h-3.5 w-3.5 mr-2 text-[#9ca3af]" />Summary</h4>
                        <p className="text-sm text-gray-300 leading-relaxed">{result.summary}</p>
                      </div>
                    )}
                    {result.skills?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-white mb-3 uppercase tracking-widest border-b border-[rgba(255,255,255,0.1)] pb-1 flex items-center"><Award className="h-3.5 w-3.5 mr-2 text-[#9ca3af]" />Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {result.skills.map((skill, i) => (
                            <Badge key={i} variant="outline" className="text-xs bg-[rgba(255,255,255,0.05)] text-gray-200 border-[rgba(255,255,255,0.2)] px-2.5 py-1">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {result.experience?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-white mb-3 uppercase tracking-widest border-b border-[rgba(255,255,255,0.1)] pb-1 flex items-center"><Briefcase className="h-3.5 w-3.5 mr-2 text-[#9ca3af]" />Experience</h4>
                        {result.experience.map((exp, i) => (
                          <div key={i} className="mb-4 last:mb-0">
                            <p className="text-sm font-bold text-white">{exp.role} <span className="text-[#9ca3af] font-normal">— {exp.company}</span></p>
                            <p className="text-xs text-gray-400 italic mb-2 mt-0.5">{exp.duration}</p>
                            <ul className="space-y-1.5 pl-2">
                               {exp.points?.map((pt, j) => <li key={j} className="text-sm text-gray-300 leading-relaxed flex items-start"><span className="mr-2 text-[#9ca3af]">•</span> <span>{pt}</span></li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                    {result.education?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-white mb-3 uppercase tracking-widest border-b border-[rgba(255,255,255,0.1)] pb-1 flex items-center"><GraduationCap className="h-3.5 w-3.5 mr-2 text-[#9ca3af]" />Education</h4>
                        {result.education.map((edu, i) => (
                          <div key={i} className="mb-3 last:mb-0">
                            <p className="text-sm font-bold text-white">{edu.institution}</p>
                            <p className="text-sm text-gray-300 mt-0.5">{edu.degree}{edu.cgpa ? ` | CGPA: ${edu.cgpa}` : ''} <span className="text-[#9ca3af] ml-1">| {edu.year}</span></p>
                          </div>
                        ))}
                      </div>
                    )}
                    {result.achievements?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-white mb-3 uppercase tracking-widest border-b border-[rgba(255,255,255,0.1)] pb-1 flex items-center"><Target className="h-3.5 w-3.5 mr-2 text-[#9ca3af]" />Achievements</h4>
                        <ul className="space-y-1.5 pl-2">
                           {result.achievements.map((ach, i) => <li key={i} className="text-sm text-gray-300 flex items-start"><span className="mr-2 text-[#9ca3af]">•</span> <span>{ach}</span></li>)}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Analysis Tab */}
              {activeTab === 'analysis' && (
                <Card className={glassCardClasses}>
                  <CardContent className="space-y-8 pt-8 max-h-[520px] overflow-y-auto pr-4 custom-scrollbar">
                    {/* Score Ring */}
                    <div className="bg-[rgba(255,255,255,0.02)] p-6 rounded-xl border border-[rgba(255,255,255,0.05)] text-center">
                        <ScoreRing score={result.resumeScore || 0} />
                        <p className="text-sm text-gray-300 mt-4 font-medium tracking-wide">
                        {result.resumeScore >= 75 ? "Excellent match! Your resume is highly tailored for this role." :
                        result.resumeScore >= 50 ? "Decent match. Implement the suggestions below to improve your chances." :
                        "Low match. You are missing key skills required by the job description."}
                        </p>
                    </div>

                    {/* Missing Skills */}
                    {result.missingSkills?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-amber-400 mb-3 flex items-center gap-2 uppercase tracking-widest">
                          <AlertTriangle className="h-4 w-4" /> Missing Keywords ({result.missingSkills.length})
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.missingSkills.map((kw, i) => (
                            <Badge key={i} variant="outline" className="text-xs bg-[rgba(245,158,11,0.1)] border-[rgba(245,158,11,0.3)] text-amber-400 px-3 py-1.5">{kw}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Suggestions */}
                    {result.suggestions?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2 uppercase tracking-widest border-b border-[rgba(255,255,255,0.1)] pb-2">
                          <TrendingUp className="h-4 w-4 text-[#9ca3af]" /> AI Improvement Suggestions
                        </h4>
                        <div className="space-y-4">
                          {result.suggestions.map((s, i) => (
                            <div key={i} className="flex items-start gap-3 bg-[rgba(255,255,255,0.02)] p-4 rounded-lg border border-[rgba(255,255,255,0.05)]">
                              <span className="flex items-center justify-center bg-[rgba(255,255,255,0.1)] text-white font-bold h-6 w-6 rounded-full text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                              <span className="text-sm text-gray-300 leading-relaxed">{s}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          ) : isGenerating ? (
            <Card className={`${glassCardClasses} h-full flex items-center justify-center min-h-[500px]`}>
              <CardContent className="text-center space-y-6">
                <Loader2 className="h-14 w-14 text-white mx-auto animate-spin drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
                <div>
                  <h3 className="text-xl font-bold text-white mb-2 tracking-wide">Generating Your Resume</h3>
                  <p className="text-sm text-[#9ca3af]">
                    Applying "{selectedTemplate?.name || 'Professional'}" layout...
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-dashed border-[rgba(255,255,255,0.15)] shadow-[0_0_40px_rgba(0,0,0,0.5)] h-full flex items-center justify-center rounded-2xl min-h-[500px]">
              <CardContent className="text-center space-y-6 p-10">
                <div className="text-7xl drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">🤖</div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-4 tracking-wide">AI Resume Engine</h3>
                  <div className="text-sm text-gray-300 space-y-3 text-left max-w-[280px] mx-auto">
                    <p className="flex items-center gap-3"><span className="w-5 h-5 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center text-xs font-bold text-white">1</span> Upload your existing resume</p>
                    <p className="flex items-center gap-3"><span className="w-5 h-5 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center text-xs font-bold text-white">2</span> Paste the target Job Description</p>
                    <p className="flex items-center gap-3"><span className="w-5 h-5 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center text-xs font-bold text-white">3</span> Review extracted keywords</p>
                    <p className="flex items-center gap-3"><span className="w-5 h-5 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center text-xs font-bold text-white">4</span> Generate ATS-friendly PDF</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}