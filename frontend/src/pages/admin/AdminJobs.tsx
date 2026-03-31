import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, Loader2, Users, BookOpen, Bell } from "lucide-react"
import { adminGetJobs, adminCreateJob, adminUpdateJob, adminDeleteJob, adminUpdatePreparation, adminTriggerDeadlineEmails } from "@/api/api"
import { toast } from "sonner"

interface PrepSection {
  topics: string[]
  leetcodeLinks: string[]
  resources: string[]
  tips: string[]
}

interface Job {
  _id: string
  title: string
  companyName: string
  description: string
  skills: string[]
  salary: string
  location: string
  deadline?: string
  driveDate?: string
  minCGPA?: number
  eligibleBranches?: string[]
  applicantCount: number
  prepFull?: PrepSection
  prepMedium?: PrepSection
  prepQuick?: PrepSection
}

const emptyForm = {
  title: "", companyName: "", description: "", skills: "", salary: "",
  location: "", deadline: "", driveDate: "", minCGPA: "", eligibleBranches: "",
}

const emptyPrepForm = {
  topics: "", leetcodeLinks: "", resources: "", tips: "",
}

function arrToStr(arr?: string[]) {
  return arr?.join("\n") || ""
}

function strToArr(s: string) {
  return s.split("\n").map((l) => l.trim()).filter(Boolean)
}

// Shared Glass Styles for Dialogs (since they render outside the main layout)
const dialogGlassClasses = "bg-[rgba(15,15,15,0.95)] backdrop-blur-3xl border border-[rgba(255,255,255,0.1)] shadow-[0_0_50px_rgba(0,0,0,0.7)] text-white";
const inputClasses = "bg-[rgba(255,255,255,0.03)] border-[rgba(255,255,255,0.1)] text-white mt-1 focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-white transition-all";
const labelClasses = "text-xs uppercase tracking-widest text-[#9ca3af] font-medium block mb-1";
const glassButtonClasses = "w-full bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] hover:bg-[rgba(255,255,255,0.15)] text-white py-6 mt-4 rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-all font-bold tracking-widest uppercase";


// ==================== PREP GUIDANCE EDIT DIALOG ====================
function PrepGuidanceDialog({
  job,
  open,
  onOpenChange,
  onSaved,
}: {
  job: Job
  open: boolean
  onOpenChange: (v: boolean) => void
  onSaved: () => void
}) {
  const [activeTab, setActiveTab] = useState<"full" | "medium" | "quick">("full")
  const [saving, setSaving] = useState(false)
  const [prepFull, setPrepFull] = useState(emptyPrepForm)
  const [prepMedium, setPrepMedium] = useState(emptyPrepForm)
  const [prepQuick, setPrepQuick] = useState(emptyPrepForm)

  useEffect(() => {
    if (open) {
      setPrepFull({
        topics: arrToStr(job.prepFull?.topics),
        leetcodeLinks: arrToStr(job.prepFull?.leetcodeLinks),
        resources: arrToStr(job.prepFull?.resources),
        tips: arrToStr(job.prepFull?.tips),
      })
      setPrepMedium({
        topics: arrToStr(job.prepMedium?.topics),
        leetcodeLinks: arrToStr(job.prepMedium?.leetcodeLinks),
        resources: arrToStr(job.prepMedium?.resources),
        tips: arrToStr(job.prepMedium?.tips),
      })
      setPrepQuick({
        topics: arrToStr(job.prepQuick?.topics),
        leetcodeLinks: arrToStr(job.prepQuick?.leetcodeLinks),
        resources: arrToStr(job.prepQuick?.resources),
        tips: arrToStr(job.prepQuick?.tips),
      })
    }
  }, [open, job])

  const currentForm = activeTab === "full" ? prepFull : activeTab === "medium" ? prepMedium : prepQuick
  const setCurrentForm = activeTab === "full" ? setPrepFull : activeTab === "medium" ? setPrepMedium : setPrepQuick

  const handleSave = async () => {
    setSaving(true)
    try {
      await adminUpdatePreparation(job._id, {
        prepFull: { topics: strToArr(prepFull.topics), leetcodeLinks: strToArr(prepFull.leetcodeLinks), resources: strToArr(prepFull.resources), tips: strToArr(prepFull.tips) },
        prepMedium: { topics: strToArr(prepMedium.topics), leetcodeLinks: strToArr(prepMedium.leetcodeLinks), resources: strToArr(prepMedium.resources), tips: strToArr(prepMedium.tips) },
        prepQuick: { topics: strToArr(prepQuick.topics), leetcodeLinks: strToArr(prepQuick.leetcodeLinks), resources: strToArr(prepQuick.resources), tips: strToArr(prepQuick.tips) },
      })
      toast.success("Preparation guidance updated!")
      onOpenChange(false)
      onSaved()
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update preparation guidance")
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { key: "full" as const, label: "Full Prep (>10 days)", activeStyle: "bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.3)] text-green-400" },
    { key: "medium" as const, label: "Medium Prep (5-10 days)", activeStyle: "bg-[rgba(234,179,8,0.1)] border border-[rgba(234,179,8,0.3)] text-yellow-400" },
    { key: "quick" as const, label: "Quick Revision (<5 days)", activeStyle: "bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] text-red-400" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${dialogGlassClasses} max-w-3xl max-h-[90vh] overflow-y-auto`}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold tracking-wide">
            <BookOpen className="h-5 w-5 text-cyan-400" />
            Prep Guidance — {job.companyName}
          </DialogTitle>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex gap-2 mt-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? tab.activeStyle
                  : "bg-transparent border border-transparent text-gray-400 hover:text-white hover:bg-[rgba(255,255,255,0.05)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form for active tab */}
        <div className="space-y-5 mt-4">
          <div>
            <Label className={labelClasses}>Preparation Topics (one per line)</Label>
            <Textarea
              className={`${inputClasses} min-h-[80px]`}
              placeholder={"Arrays & Strings\nDynamic Programming\nSQL Basics"}
              value={currentForm.topics}
              onChange={(e) => setCurrentForm({ ...currentForm, topics: e.target.value })}
            />
          </div>
          <div>
            <Label className={labelClasses}>LeetCode / Practice Links (one per line)</Label>
            <Textarea
              className={`${inputClasses} min-h-[80px]`}
              placeholder={"https://leetcode.com/problems/two-sum\nhttps://leetcode.com/problems/reverse-linked-list"}
              value={currentForm.leetcodeLinks}
              onChange={(e) => setCurrentForm({ ...currentForm, leetcodeLinks: e.target.value })}
            />
          </div>
          <div>
            <Label className={labelClasses}>Resources / Study Material (one per line)</Label>
            <Textarea
              className={`${inputClasses} min-h-[80px]`}
              placeholder={"GeeksforGeeks DSA Sheet\nNeetCode 150\nAptitude - IndiaBix"}
              value={currentForm.resources}
              onChange={(e) => setCurrentForm({ ...currentForm, resources: e.target.value })}
            />
          </div>
          <div>
            <Label className={labelClasses}>Tips & Suggestions (one per line)</Label>
            <Textarea
              className={`${inputClasses} min-h-[80px]`}
              placeholder={"Focus on time complexity\nPractice mock interviews\nRevise DBMS concepts"}
              value={currentForm.tips}
              onChange={(e) => setCurrentForm({ ...currentForm, tips: e.target.value })}
            />
          </div>

          <Button onClick={handleSave} disabled={saving} className={glassButtonClasses}>
            {saving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
            Save Guidance
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ==================== MAIN ADMIN JOBS PAGE ====================
export default function AdminJobs() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [prepDialogJob, setPrepDialogJob] = useState<Job | null>(null)
  const [sendingEmails, setSendingEmails] = useState(false)

  const fetchJobs = async () => {
    try {
      const { data } = await adminGetJobs()
      setJobs(data)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load jobs")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchJobs() }, [])

  const openCreate = () => {
    setEditingJob(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (job: Job) => {
    setEditingJob(job)
    setForm({
      title: job.title,
      companyName: job.companyName,
      description: job.description,
      skills: job.skills.join(", "),
      salary: job.salary,
      location: job.location,
      deadline: job.deadline ? new Date(job.deadline).toISOString().split("T")[0] : "",
      driveDate: job.driveDate ? new Date(job.driveDate).toISOString().split("T")[0] : "",
      minCGPA: job.minCGPA?.toString() || "",
      eligibleBranches: job.eligibleBranches?.join(", ") || "",
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.title || !form.companyName || !form.description || !form.location) {
      toast.error("Please fill in all required fields")
      return
    }
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        companyName: form.companyName,
        description: form.description,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        salary: form.salary || "Not disclosed",
        location: form.location,
        deadline: form.deadline || undefined,
        driveDate: form.driveDate || undefined,
        minCGPA: form.minCGPA ? parseFloat(form.minCGPA) : 0,
        eligibleBranches: form.eligibleBranches.split(",").map((s) => s.trim()).filter(Boolean),
      }

      if (editingJob) {
        await adminUpdateJob(editingJob._id, payload)
        toast.success("Job updated")
      } else {
        await adminCreateJob(payload)
        toast.success("Job created")
      }
      setDialogOpen(false)
      fetchJobs()
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save job")
    } finally {
      setSaving(false)
    }
  }

  const handleSendReminders = async () => {
    setSendingEmails(true)
    try {
      const { data } = await adminTriggerDeadlineEmails()
      toast.success(data.message)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to send reminders")
    } finally {
      setSendingEmails(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await adminDeleteJob(id)
      toast.success("Job deleted")
      setDeleteConfirm(null)
      fetchJobs()
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete job")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-12 w-12 text-[#9ca3af] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-wide">Job Management</h1>
          <p className="text-gray-400 mt-1">{jobs.length} jobs posted</p>
        </div>
        
        <div className="flex gap-3">
          
          <Button 
            onClick={handleSendReminders} 
            disabled={sendingEmails} 
            className="bg-[rgba(16,185,129,0.1)] text-emerald-400 border border-[rgba(16,185,129,0.3)] hover:bg-[rgba(16,185,129,0.2)] transition-colors backdrop-blur-md rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.1)]"
          >
            {sendingEmails ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Bell className="h-4 w-4 mr-2" />} 
            Run Deadline Scan
          </Button>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openCreate} className="bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] text-white hover:bg-[rgba(255,255,255,0.2)] backdrop-blur-md transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] rounded-lg">
                <Plus className="h-4 w-4 mr-2" /> Add Job
              </Button>
            </DialogTrigger>
          <DialogContent className={`${dialogGlassClasses} max-w-3xl max-h-[90vh] overflow-y-auto`}>
            <DialogHeader className="border-b border-[rgba(255,255,255,0.05)] pb-4 mb-2">
              <DialogTitle className="text-2xl font-bold tracking-wide">
                {editingJob ? "Edit Job Listing" : "Create New Job"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-5 mt-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className={labelClasses}>Job Title *</Label>
                  <Input className={inputClasses} value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div>
                  <Label className={labelClasses}>Company Name *</Label>
                  <Input className={inputClasses} value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
                </div>
              </div>
              <div>
                <Label className={labelClasses}>Description *</Label>
                <Textarea className={`${inputClasses} min-h-[120px]`} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className={labelClasses}>Skills (comma separated)</Label>
                  <Input className={inputClasses} placeholder="React, Node.js, MongoDB"
                    value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
                </div>
                <div>
                  <Label className={labelClasses}>Salary</Label>
                  <Input className={inputClasses} placeholder="6-8 LPA"
                    value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className={labelClasses}>Location *</Label>
                  <Input className={inputClasses} value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </div>
                <div>
                  <Label className={labelClasses}>Application Deadline</Label>
                  <Input type="date" className={inputClasses}
                    value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className={labelClasses}>Drive Date</Label>
                  <Input type="date" className={inputClasses}
                    value={form.driveDate} onChange={(e) => setForm({ ...form, driveDate: e.target.value })} />
                  <p className="text-[10px] text-[#9ca3af] mt-1 tracking-wide">Used to trigger automated prep guidance emails</p>
                </div>
                <div>
                  <Label className={labelClasses}>Min CGPA</Label>
                  <Input type="number" step="0.1" className={inputClasses}
                    placeholder="7.0" value={form.minCGPA} onChange={(e) => setForm({ ...form, minCGPA: e.target.value })} />
                </div>
              </div>
              <div>
                <Label className={labelClasses}>Eligible Branches (comma separated)</Label>
                <Input className={inputClasses} placeholder="CSE, ECE, IT"
                  value={form.eligibleBranches} onChange={(e) => setForm({ ...form, eligibleBranches: e.target.value })} />
              </div>
              <Button onClick={handleSave} disabled={saving} className={glassButtonClasses}>
                {saving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                {editingJob ? "Update Job" : "Create Job"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-[rgba(255,255,255,0.05)] hover:bg-transparent">
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Title</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Company</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Location</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Salary</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Applicants</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Drive Date</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.length === 0 ? (
                <TableRow className="border-[rgba(255,255,255,0.05)]">
                  <TableCell colSpan={7} className="text-center text-[#9ca3af] py-12">
                    No jobs posted yet. Click "Add Job" to create one.
                  </TableCell>
                </TableRow>
              ) : (
                jobs.map((job) => (
                  <TableRow key={job._id} className="border-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                    <TableCell className="text-white font-medium">{job.title}</TableCell>
                    <TableCell className="text-gray-300">{job.companyName}</TableCell>
                    <TableCell className="text-gray-300">{job.location}</TableCell>
                    <TableCell className="text-gray-300">{job.salary}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-[rgba(59,130,246,0.1)] text-blue-400 border-[rgba(59,130,246,0.3)]">
                        <Users className="h-3 w-3 mr-1.5" />{job.applicantCount}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300 font-mono text-sm">
                      {job.driveDate ? new Date(job.driveDate).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" className="text-cyan-400 hover:text-white hover:bg-[rgba(34,211,238,0.1)] transition-colors" title="Edit Preparation Guidance"
                          onClick={() => setPrepDialogJob(job)}>
                          <BookOpen className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors" onClick={() => openEdit(job)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {deleteConfirm === job._id ? (
                          <div className="flex gap-1 items-center ml-2 bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] rounded-md px-1">
                            <Button size="sm" variant="ghost" className="text-red-400 hover:text-white hover:bg-red-500/50 h-7 px-2" onClick={() => handleDelete(job._id)}>Yes</Button>
                            <div className="w-px h-4 bg-red-500/30" />
                            <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white h-7 px-2" onClick={() => setDeleteConfirm(null)}>No</Button>
                          </div>
                        ) : (
                          <Button size="sm" variant="ghost" className="text-red-400 hover:text-white hover:bg-[rgba(239,68,68,0.2)] transition-colors" onClick={() => setDeleteConfirm(job._id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Preparation Guidance Dialog */}
      {prepDialogJob && (
        <PrepGuidanceDialog
          job={prepDialogJob}
          open={!!prepDialogJob}
          onOpenChange={(v) => { if (!v) setPrepDialogJob(null) }}
          onSaved={fetchJobs}
        />
      )}
    </div>
  )
}