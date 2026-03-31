import { useState, useEffect } from "react"
import { Button } from "@/components/ui/enhanced-button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  FileText, Briefcase, Loader2, User, Award, GraduationCap, Download,
  ArrowLeft, ArrowRight, Sparkles, Plus, Trash2, Target, AlertTriangle,
  TrendingUp, CheckCircle, Code, FlaskConical, LayoutTemplate, Zap,
} from "lucide-react"
import { toast } from "sonner"
import {
  getTemplates, improveContent, generateFromTemplate, downloadTemplatePDF,
  type TemplateInfo, type ResumeFormData, type TemplateResult,
} from "@/api/api"

// ==================== Step Indicator ====================
function StepIndicator({ current, steps }: { current: number; steps: string[] }) {
  return (
    <div className="flex items-center justify-center gap-1 mb-6">
      {steps.map((label, i) => (
        <div key={i} className="flex items-center">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
            i === current ? "bg-primary text-primary-foreground" :
            i < current ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
          }`}>
            <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] bg-white/20">
              {i < current ? "✓" : i + 1}
            </span>
            <span className="hidden sm:inline">{label}</span>
          </div>
          {i < steps.length - 1 && <div className={`w-6 h-0.5 mx-1 ${i < current ? "bg-primary" : "bg-muted"}`} />}
        </div>
      ))}
    </div>
  )
}

// ==================== Score Ring ====================
function ScoreRing({ score }: { score: number }) {
  const r = 46, c = 2 * Math.PI * r
  const offset = c - (score / 100) * c
  const color = score >= 75 ? "#22c55e" : score >= 50 ? "#eab308" : "#ef4444"
  return (
    <div className="relative w-28 h-28 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="hsl(var(--border))" strokeWidth="7" opacity="0.3" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={offset} style={{ transition: "stroke-dashoffset 1.5s ease-out" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black text-foreground">{score}</span>
        <span className="text-[8px] text-muted-foreground font-semibold uppercase tracking-wider">Score</span>
      </div>
    </div>
  )
}

// ==================== Template Card ====================
function TemplateCard({ t, selected, onClick, icon }: { t: TemplateInfo; selected: boolean; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
      selected ? "border-primary bg-primary/5 shadow-md" : "border-border hover:border-primary/40 hover:bg-muted/30"
    }`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
          selected ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
        }`}>{icon}</div>
        <div>
          <h4 className="text-sm font-bold text-foreground">{t.name}</h4>
          <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
        </div>
      </div>
    </button>
  )
}

// ==================== Empty Resume Data ====================
const emptyResumeData: ResumeFormData = {
  name: "", email: "", phone: "", linkedin: "", github: "", summary: "",
  skills: [],
  experience: [{ company: "", role: "", duration: "", points: [""] }],
  projects: [{ title: "", description: "", technologies: "" }],
  education: [{ degree: "", university: "", year: "", cgpa: "" }],
  certifications: [],
}

// ==================== Main Component ====================
export function ResumeBuilder() {
  const [step, setStep] = useState(0)
  const [templates, setTemplates] = useState<{ standard: TemplateInfo[]; latex: TemplateInfo[] }>({ standard: [], latex: [] })
  const [selectedCategory, setSelectedCategory] = useState<"standard" | "latex">("standard")
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [resumeData, setResumeData] = useState<ResumeFormData>({ ...emptyResumeData })
  const [jobDescription, setJobDescription] = useState("")
  const [isImproving, setIsImproving] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [result, setResult] = useState<TemplateResult | null>(null)
  const [skillInput, setSkillInput] = useState("")
  const [certInput, setCertInput] = useState("")

  const steps = ["Template", "Details", "Review", "Result"]

  useEffect(() => {
    getTemplates().then(({ data }) => setTemplates(data)).catch(() => {})
  }, [])

  // ========== Helpers ==========
  const updateField = (field: keyof ResumeFormData, value: any) =>
    setResumeData(prev => ({ ...prev, [field]: value }))

  const addSkill = () => {
    if (!skillInput.trim()) return
    updateField("skills", [...resumeData.skills, skillInput.trim()])
    setSkillInput("")
  }

  const removeSkill = (i: number) => updateField("skills", resumeData.skills.filter((_, idx) => idx !== i))

  const addCert = () => {
    if (!certInput.trim()) return
    updateField("certifications", [...resumeData.certifications, certInput.trim()])
    setCertInput("")
  }

  const addExperience = () => updateField("experience", [...resumeData.experience, { company: "", role: "", duration: "", points: [""] }])
  const removeExperience = (i: number) => updateField("experience", resumeData.experience.filter((_, idx) => idx !== i))

  const updateExperience = (i: number, field: string, value: any) => {
    const updated = [...resumeData.experience]
    updated[i] = { ...updated[i], [field]: value }
    updateField("experience", updated)
  }

  const addProject = () => updateField("projects", [...resumeData.projects, { title: "", description: "", technologies: "" }])
  const removeProject = (i: number) => updateField("projects", resumeData.projects.filter((_, idx) => idx !== i))

  const updateProject = (i: number, field: string, value: string) => {
    const updated = [...resumeData.projects]
    updated[i] = { ...updated[i], [field]: value }
    updateField("projects", updated)
  }

  const addEducation = () => updateField("education", [...resumeData.education, { degree: "", university: "", year: "", cgpa: "" }])
  const removeEducation = (i: number) => updateField("education", resumeData.education.filter((_, idx) => idx !== i))

  const updateEducation = (i: number, field: string, value: string) => {
    const updated = [...resumeData.education]
    updated[i] = { ...updated[i], [field]: value }
    updateField("education", updated)
  }

  // ========== Actions ==========
  const handleImprove = async () => {
    setIsImproving(true)
    try {
      const { data } = await improveContent(resumeData, jobDescription || undefined)
      setResumeData(prev => ({ ...prev, ...data }))
      toast.success("Content improved by AI!")
    } catch {
      toast.error("Failed to improve content")
    } finally {
      setIsImproving(false)
    }
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const { data } = await generateFromTemplate({
        templateCategory: selectedCategory,
        templateId: selectedTemplate,
        resumeData,
        jobDescription: jobDescription || undefined,
      })
      setResult(data)
      setStep(3)
      toast.success("Resume generated!")
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to generate resume")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = async (format: 'pdf' | 'docx') => {
    setIsDownloading(true)
    try {
      const response = await downloadTemplatePDF({
        templateCategory: selectedCategory,
        templateId: selectedTemplate,
        resumeData,
        format,
      })
      const blob = new Blob([response.data], {
        type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `resume_${resumeData.name?.replace(/\s+/g, '_') || 'generated'}.${format}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Downloaded as ${format.toUpperCase()}!`)
    } catch {
      toast.error("Download failed")
    } finally {
      setIsDownloading(false)
    }
  }

  const canProceed = () => {
    if (step === 0) return !!selectedTemplate
    if (step === 1) return !!resumeData.name && !!resumeData.email
    return true
  }

  // ==================== RENDER ====================
  return (
    <div className="max-w-5xl mx-auto">
      <StepIndicator current={step} steps={steps} />

      {/* ========== STEP 0: Template Selection ========== */}
      {step === 0 && (
        <Card className="glow-blue bg-card/90 slide-in">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gradient flex items-center justify-center gap-2">
              <LayoutTemplate className="h-6 w-6" /> Choose a Template
            </CardTitle>
            <p className="text-sm text-muted-foreground">Select a template style for your resume</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Category Toggle */}
            <div className="flex gap-2 bg-muted/30 rounded-lg p-1 border border-border">
              <button onClick={() => { setSelectedCategory("standard"); setSelectedTemplate("") }}
                className={`flex-1 py-2.5 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                  selectedCategory === "standard" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"
                }`}>
                <FileText className="h-4 w-4" /> Standard Templates
              </button>
              <button onClick={() => { setSelectedCategory("latex"); setSelectedTemplate("") }}
                className={`flex-1 py-2.5 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                  selectedCategory === "latex" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"
                }`}>
                <Code className="h-4 w-4" /> Professional LaTeX
              </button>
            </div>

            {/* Template Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(templates[selectedCategory] || []).map(t => (
                <TemplateCard key={t.id} t={t} selected={selectedTemplate === t.id}
                  onClick={() => setSelectedTemplate(t.id)}
                  icon={t.id === 'software_engineer' || t.id === 'modern' ? <Code className="h-5 w-5" /> :
                    t.id === 'data_science' || t.id === 'professional' ? <FlaskConical className="h-5 w-5" /> :
                    <GraduationCap className="h-5 w-5" />}
                />
              ))}
            </div>

            {/* Optional JD */}
            <div>
              <Label className="text-sm font-semibold mb-2 flex items-center gap-1">
                <Briefcase className="h-4 w-4" /> Job Description <span className="text-muted-foreground font-normal">(optional — for AI scoring)</span>
              </Label>
              <Textarea placeholder="Paste job description here for ATS scoring and skill suggestions..."
                value={jobDescription} onChange={e => setJobDescription(e.target.value)}
                className="min-h-[100px] resize-none bg-background/50" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* ========== STEP 1: Resume Data Form ========== */}
      {step === 1 && (
        <Card className="glow-blue bg-card/90 slide-in">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gradient flex items-center gap-2">
              <User className="h-5 w-5" /> Enter Your Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 max-h-[65vh] overflow-y-auto pr-2">
            {/* Personal Info */}
            <div>
              <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-1"><User className="h-3.5 w-3.5 text-primary" /> Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label className="text-xs mb-1">Full Name *</Label><Input placeholder="John Doe" value={resumeData.name} onChange={e => updateField("name", e.target.value)} className="bg-background/50" /></div>
                <div><Label className="text-xs mb-1">Email *</Label><Input placeholder="john@email.com" value={resumeData.email} onChange={e => updateField("email", e.target.value)} className="bg-background/50" /></div>
                <div><Label className="text-xs mb-1">Phone</Label><Input placeholder="+91 9876543210" value={resumeData.phone} onChange={e => updateField("phone", e.target.value)} className="bg-background/50" /></div>
                <div><Label className="text-xs mb-1">LinkedIn</Label><Input placeholder="linkedin.com/in/johndoe" value={resumeData.linkedin} onChange={e => updateField("linkedin", e.target.value)} className="bg-background/50" /></div>
                <div><Label className="text-xs mb-1">GitHub</Label><Input placeholder="github.com/johndoe" value={resumeData.github} onChange={e => updateField("github", e.target.value)} className="bg-background/50" /></div>
              </div>
            </div>

            {/* Summary */}
            <div>
              <Label className="text-xs mb-1">Professional Summary</Label>
              <Textarea placeholder="2-3 sentence professional summary..." value={resumeData.summary}
                onChange={e => updateField("summary", e.target.value)} className="min-h-[60px] resize-none bg-background/50" />
            </div>

            {/* Skills */}
            <div>
              <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-1"><Award className="h-3.5 w-3.5 text-primary" /> Skills</h3>
              <div className="flex gap-2 mb-2">
                <Input placeholder="Add a skill..." value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill())}
                  className="flex-1 bg-background/50 h-9 text-sm" />
                <Button size="sm" variant="outline" onClick={addSkill} className="h-9"><Plus className="h-3.5 w-3.5" /></Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {resumeData.skills.map((s, i) => (
                  <Badge key={i} variant="secondary" className="text-xs gap-1 pr-1 bg-primary/10 text-primary border-primary/20">
                    {s} <button onClick={() => removeSkill(i)}><Trash2 className="h-2.5 w-2.5 hover:text-red-400" /></button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1"><Briefcase className="h-3.5 w-3.5 text-primary" /> Experience</h3>
                <Button size="sm" variant="outline" onClick={addExperience} className="h-7 text-xs"><Plus className="h-3 w-3 mr-1" />Add</Button>
              </div>
              {resumeData.experience.map((exp, i) => (
                <div key={i} className="p-3 rounded-lg border border-border bg-background/30 mb-2 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground font-medium">Experience {i + 1}</span>
                    {resumeData.experience.length > 1 && (
                      <button onClick={() => removeExperience(i)} className="text-red-400 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input placeholder="Company" value={exp.company} onChange={e => updateExperience(i, "company", e.target.value)} className="bg-background/50 h-8 text-xs" />
                    <Input placeholder="Role" value={exp.role} onChange={e => updateExperience(i, "role", e.target.value)} className="bg-background/50 h-8 text-xs" />
                    <Input placeholder="Duration (e.g., Jan 2023 - Present)" value={exp.duration} onChange={e => updateExperience(i, "duration", e.target.value)} className="bg-background/50 h-8 text-xs col-span-2" />
                  </div>
                  <Textarea placeholder="Key achievements (one per line)..."
                    value={exp.points?.join("\n") || ""}
                    onChange={e => updateExperience(i, "points", e.target.value.split("\n"))}
                    className="min-h-[50px] resize-none bg-background/50 text-xs" />
                </div>
              ))}
            </div>

            {/* Projects */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1"><Code className="h-3.5 w-3.5 text-primary" /> Projects</h3>
                <Button size="sm" variant="outline" onClick={addProject} className="h-7 text-xs"><Plus className="h-3 w-3 mr-1" />Add</Button>
              </div>
              {resumeData.projects.map((proj, i) => (
                <div key={i} className="p-3 rounded-lg border border-border bg-background/30 mb-2 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground font-medium">Project {i + 1}</span>
                    {resumeData.projects.length > 1 && (
                      <button onClick={() => removeProject(i)} className="text-red-400 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                  <Input placeholder="Project Title" value={proj.title} onChange={e => updateProject(i, "title", e.target.value)} className="bg-background/50 h-8 text-xs" />
                  <Input placeholder="Technologies (e.g., React, Node.js, MongoDB)" value={proj.technologies} onChange={e => updateProject(i, "technologies", e.target.value)} className="bg-background/50 h-8 text-xs" />
                  <Textarea placeholder="Project description..." value={proj.description}
                    onChange={e => updateProject(i, "description", e.target.value)}
                    className="min-h-[40px] resize-none bg-background/50 text-xs" />
                </div>
              ))}
            </div>

            {/* Education */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5 text-primary" /> Education</h3>
                <Button size="sm" variant="outline" onClick={addEducation} className="h-7 text-xs"><Plus className="h-3 w-3 mr-1" />Add</Button>
              </div>
              {resumeData.education.map((edu, i) => (
                <div key={i} className="p-3 rounded-lg border border-border bg-background/30 mb-2">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-muted-foreground font-medium">Education {i + 1}</span>
                    {resumeData.education.length > 1 && (
                      <button onClick={() => removeEducation(i)} className="text-red-400 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input placeholder="Degree (e.g., B.Tech CSE)" value={edu.degree} onChange={e => updateEducation(i, "degree", e.target.value)} className="bg-background/50 h-8 text-xs" />
                    <Input placeholder="University" value={edu.university} onChange={e => updateEducation(i, "university", e.target.value)} className="bg-background/50 h-8 text-xs" />
                    <Input placeholder="Year" value={edu.year} onChange={e => updateEducation(i, "year", e.target.value)} className="bg-background/50 h-8 text-xs" />
                    <Input placeholder="CGPA" value={edu.cgpa} onChange={e => updateEducation(i, "cgpa", e.target.value)} className="bg-background/50 h-8 text-xs" />
                  </div>
                </div>
              ))}
            </div>

            {/* Certifications */}
            <div>
              <h3 className="text-sm font-bold text-foreground mb-2">Certifications</h3>
              <div className="flex gap-2 mb-2">
                <Input placeholder="Add certification..." value={certInput}
                  onChange={e => setCertInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addCert())}
                  className="flex-1 bg-background/50 h-9 text-sm" />
                <Button size="sm" variant="outline" onClick={addCert} className="h-9"><Plus className="h-3.5 w-3.5" /></Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {resumeData.certifications.map((c, i) => (
                  <Badge key={i} variant="outline" className="text-xs gap-1 pr-1">
                    {c} <button onClick={() => updateField("certifications", resumeData.certifications.filter((_, idx) => idx !== i))}><Trash2 className="h-2.5 w-2.5 hover:text-red-400" /></button>
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ========== STEP 2: Review & Improve ========== */}
      {step === 2 && (
        <Card className="glow-blue bg-card/90 slide-in">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-gradient flex items-center gap-2">
                <Sparkles className="h-5 w-5" /> Review & Generate
              </CardTitle>
              <Button size="sm" variant="outline" onClick={handleImprove} disabled={isImproving}>
                {isImproving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Sparkles className="h-3.5 w-3.5 mr-1" />}
                AI Improve
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {/* Preview */}
            <div className="text-center border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground">{resumeData.name}</h3>
              <p className="text-xs text-muted-foreground">
                {[resumeData.email, resumeData.phone, resumeData.linkedin, resumeData.github].filter(Boolean).join(" | ")}
              </p>
            </div>

            {resumeData.summary && (
              <div><h4 className="text-xs font-bold text-primary mb-1 flex items-center gap-1"><User className="h-3 w-3" />Summary</h4>
                <p className="text-xs text-muted-foreground">{resumeData.summary}</p></div>
            )}

            {resumeData.skills.length > 0 && (
              <div><h4 className="text-xs font-bold text-primary mb-1.5 flex items-center gap-1"><Award className="h-3 w-3" />Skills</h4>
                <div className="flex flex-wrap gap-1">{resumeData.skills.map((s, i) => <Badge key={i} variant="secondary" className="text-[10px] bg-primary/10 text-primary">{s}</Badge>)}</div></div>
            )}

            {resumeData.experience.filter(e => e.company || e.role).length > 0 && (
              <div><h4 className="text-xs font-bold text-primary mb-1.5 flex items-center gap-1"><Briefcase className="h-3 w-3" />Experience</h4>
                {resumeData.experience.filter(e => e.company || e.role).map((exp, i) => (
                  <div key={i} className="mb-2"><p className="text-xs font-semibold text-foreground">{exp.role} — {exp.company}</p>
                    <p className="text-[10px] text-muted-foreground italic">{exp.duration}</p>
                    {exp.points?.filter(Boolean).map((pt, j) => <p key={j} className="text-xs text-muted-foreground">• {pt}</p>)}</div>
                ))}</div>
            )}

            {resumeData.projects.filter(p => p.title).length > 0 && (
              <div><h4 className="text-xs font-bold text-primary mb-1.5 flex items-center gap-1"><Code className="h-3 w-3" />Projects</h4>
                {resumeData.projects.filter(p => p.title).map((proj, i) => (
                  <div key={i} className="mb-2"><p className="text-xs font-semibold text-foreground">{proj.title}</p>
                    {proj.technologies && <p className="text-[10px] text-muted-foreground italic">{proj.technologies}</p>}
                    {proj.description && <p className="text-xs text-muted-foreground">{proj.description}</p>}</div>
                ))}</div>
            )}

            {resumeData.education.filter(e => e.degree).length > 0 && (
              <div><h4 className="text-xs font-bold text-primary mb-1.5 flex items-center gap-1"><GraduationCap className="h-3 w-3" />Education</h4>
                {resumeData.education.filter(e => e.degree).map((edu, i) => (
                  <div key={i} className="mb-1"><p className="text-xs font-semibold text-foreground">{edu.degree}</p>
                    <p className="text-[10px] text-muted-foreground">{edu.university}{edu.cgpa ? ` | CGPA: ${edu.cgpa}` : ''} | {edu.year}</p></div>
                ))}</div>
            )}

            <div className="pt-2 text-center">
              <p className="text-xs text-muted-foreground mb-2">Template: <span className="text-primary font-semibold">{selectedCategory === 'latex' ? 'LaTeX' : 'Standard'} — {selectedTemplate}</span></p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ========== STEP 3: Result ========== */}
      {step === 3 && result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 slide-in">
          {/* Score & Suggestions */}
          <Card className="glow-blue bg-card/90">
            <CardContent className="space-y-5 pt-6">
              <ScoreRing score={result.resumeScore || 0} />
              <p className="text-center text-xs text-muted-foreground">
                {result.resumeScore >= 75 ? "Great match!" : result.resumeScore >= 50 ? "Good. See suggestions below." : "Consider adding missing skills."}
              </p>

              {result.missingSkills?.length > 0 && (
                <div><h4 className="text-xs font-bold text-amber-400 mb-1.5 flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Missing Skills</h4>
                  <div className="flex flex-wrap gap-1">{result.missingSkills.map((s, i) => <Badge key={i} variant="outline" className="text-[10px] border-amber-500/30 text-amber-400">{s}</Badge>)}</div></div>
              )}

              {result.suggestions?.length > 0 && (
                <div><h4 className="text-xs font-bold text-primary mb-1.5 flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Suggestions</h4>
                  {result.suggestions.map((s, i) => <p key={i} className="text-[10px] text-muted-foreground mb-1"><span className="text-primary font-bold">{i + 1}.</span> {s}</p>)}</div>
              )}

              {/* Download */}
              <div className="space-y-2 pt-2">
                <Button className="w-full" variant="hero" onClick={() => handleDownload('pdf')} disabled={isDownloading}>
                  {isDownloading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />} Download PDF
                </Button>
                <Button className="w-full" variant="outline" onClick={() => handleDownload('docx')} disabled={isDownloading}>
                  <Download className="h-4 w-4 mr-2" /> Download DOCX
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Resume Preview */}
          <Card className="glow-blue bg-card/90 lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-gradient flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Resume Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              <div className="text-center border-b border-border pb-3">
                <h3 className="text-xl font-bold text-foreground">{resumeData.name}</h3>
                <p className="text-xs text-muted-foreground">{[resumeData.email, resumeData.phone, resumeData.linkedin, resumeData.github].filter(Boolean).join(" | ")}</p>
              </div>
              {resumeData.summary && <div><h4 className="text-xs font-bold text-primary mb-1">Summary</h4><p className="text-xs text-muted-foreground">{resumeData.summary}</p></div>}
              {resumeData.skills.length > 0 && <div><h4 className="text-xs font-bold text-primary mb-1">Skills</h4><div className="flex flex-wrap gap-1">{resumeData.skills.map((s, i) => <Badge key={i} variant="secondary" className="text-[10px] bg-primary/10 text-primary">{s}</Badge>)}</div></div>}
              {resumeData.experience.filter(e => e.role).map((exp, i) => (
                <div key={i}>{i === 0 && <h4 className="text-xs font-bold text-primary mb-1">Experience</h4>}
                  <p className="text-xs font-semibold">{exp.role} — {exp.company}</p><p className="text-[10px] text-muted-foreground italic">{exp.duration}</p>
                  {exp.points?.filter(Boolean).map((pt, j) => <p key={j} className="text-xs text-muted-foreground">• {pt}</p>)}</div>
              ))}
              {resumeData.projects.filter(p => p.title).map((proj, i) => (
                <div key={i}>{i === 0 && <h4 className="text-xs font-bold text-primary mb-1">Projects</h4>}
                  <p className="text-xs font-semibold">{proj.title}</p>{proj.technologies && <p className="text-[10px] text-muted-foreground italic">{proj.technologies}</p>}
                  {proj.description && <p className="text-xs text-muted-foreground">{proj.description}</p>}</div>
              ))}
              {resumeData.education.filter(e => e.degree).map((edu, i) => (
                <div key={i}>{i === 0 && <h4 className="text-xs font-bold text-primary mb-1">Education</h4>}
                  <p className="text-xs font-semibold">{edu.degree}</p><p className="text-[10px] text-muted-foreground">{edu.university} | {edu.year}{edu.cgpa ? ` | CGPA: ${edu.cgpa}` : ''}</p></div>
              ))}
              {resumeData.certifications.length > 0 && <div><h4 className="text-xs font-bold text-primary mb-1">Certifications</h4>{resumeData.certifications.map((c, i) => <p key={i} className="text-xs text-muted-foreground">• {c}</p>)}</div>}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ========== Navigation ========== */}
      {step < 3 && (
        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          {step === 2 ? (
            <Button variant="hero" onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</> : <><Zap className="h-4 w-4 mr-2" /> Generate Resume</>}
            </Button>
          ) : (
            <Button variant="hero" onClick={() => setStep(s => s + 1)} disabled={!canProceed()}>
              Next <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="flex justify-center mt-6">
          <Button variant="outline" onClick={() => { setStep(0); setResult(null) }}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Build Another Resume
          </Button>
        </div>
      )}
    </div>
  )
}
