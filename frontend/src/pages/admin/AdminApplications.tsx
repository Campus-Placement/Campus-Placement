import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, Search } from "lucide-react"
import { adminGetApplications, adminUpdateApplicationStatus, adminGetJobs } from "@/api/api"
import { toast } from "sonner"

interface Application {
  _id: string
  token: string
  applicant: { _id: string; name: string; email: string; rollNumber: string }
  job: { _id: string; title: string; companyName: string }
  status: string
  createdAt: string
}

interface JobOption {
  _id: string
  title: string
  companyName: string
}

const STATUS_OPTIONS = ["submitted", "under_review", "interview_scheduled", "selected", "rejected"]

// Upgraded to Glassmorphism Status Colors
const statusColors: Record<string, string> = {
  submitted: "bg-[rgba(59,130,246,0.1)] text-blue-400 border-[rgba(59,130,246,0.3)]",
  under_review: "bg-[rgba(245,158,11,0.1)] text-amber-400 border-[rgba(245,158,11,0.3)]",
  interview_scheduled: "bg-[rgba(168,85,247,0.1)] text-purple-400 border-[rgba(168,85,247,0.3)]",
  selected: "bg-[rgba(16,185,129,0.1)] text-emerald-400 border-[rgba(16,185,129,0.3)]",
  rejected: "bg-[rgba(239,68,68,0.1)] text-red-400 border-[rgba(239,68,68,0.3)]",
}

// Shared Glass Styles
const glassCardClasses = "bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-[0_0_40px_rgba(0,0,0,0.5)] text-white rounded-2xl";

// Specific Glass Styles for Select/Dropdowns (Overriding standard opaque styles)
const selectTriggerClasses = "bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-white hover:bg-[rgba(255,255,255,0.08)] focus:ring-1 focus:ring-white transition-all backdrop-blur-md";
const selectContentClasses = "bg-[rgba(15,15,15,0.95)] backdrop-blur-3xl border-[rgba(255,255,255,0.1)] text-white shadow-[0_0_50px_rgba(0,0,0,0.7)]";
const selectItemClasses = "focus:bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.1)] focus:text-white cursor-pointer transition-colors";

export default function AdminApplications() {
  const [applications, setApplications] = useState<Application[]>([])
  const [jobs, setJobs] = useState<JobOption[]>([])
  const [loading, setLoading] = useState(true)
  const [filterJob, setFilterJob] = useState("")
  const [filterStatus, setFilterStatus] = useState("")
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const fetchApplications = async () => {
    try {
      const params: any = {}
      if (filterJob && filterJob !== "all") params.job = filterJob
      if (filterStatus && filterStatus !== "all") params.status = filterStatus
      const { data } = await adminGetApplications(params)
      setApplications(data)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load applications")
    } finally {
      setLoading(false)
    }
  }

  const fetchJobs = async () => {
    try {
      const { data } = await adminGetJobs()
      setJobs(data)
    } catch {}
  }

  useEffect(() => { fetchJobs() }, [])
  useEffect(() => { fetchApplications() }, [filterJob, filterStatus])

  const handleStatusChange = async (appId: string, newStatus: string) => {
    setUpdatingId(appId)
    try {
      await adminUpdateApplicationStatus(appId, newStatus)
      toast.success("Status updated")
      fetchApplications()
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update status")
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-12 w-12 text-[#9ca3af] animate-spin drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-wide">Applications</h1>
        <p className="text-gray-400 mt-1">{applications.length} applications found</p>
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <Select value={filterJob} onValueChange={setFilterJob}>
          <SelectTrigger className={`w-[250px] ${selectTriggerClasses}`}>
            <SelectValue placeholder="Filter by Job" />
          </SelectTrigger>
          <SelectContent className={selectContentClasses}>
            <SelectItem value="all" className={selectItemClasses}>All Jobs</SelectItem>
            {jobs.map((job) => (
              <SelectItem key={job._id} value={job._id} className={selectItemClasses}>
                {job.title} - {job.companyName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className={`w-[200px] ${selectTriggerClasses}`}>
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent className={selectContentClasses}>
            <SelectItem value="all" className={selectItemClasses}>All Statuses</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s} className={selectItemClasses}>
                {s.replace("_", " ").toUpperCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Main Table */}
      <Card className={glassCardClasses}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-[rgba(255,255,255,0.05)] hover:bg-transparent">
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Student</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Roll No</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Job</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Company</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Token</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Status</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Date</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Update Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.length === 0 ? (
                <TableRow className="border-[rgba(255,255,255,0.05)]">
                  <TableCell colSpan={8} className="text-center text-[#9ca3af] py-12">
                    No applications found
                  </TableCell>
                </TableRow>
              ) : (
                applications.map((app) => (
                  <TableRow key={app._id} className="border-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                    <TableCell className="text-white font-medium">{app.applicant?.name || "N/A"}</TableCell>
                    <TableCell className="text-gray-300 font-mono text-xs">{app.applicant?.rollNumber || "N/A"}</TableCell>
                    <TableCell className="text-gray-300">{app.job?.title || "N/A"}</TableCell>
                    <TableCell className="text-gray-300">{app.job?.companyName || "N/A"}</TableCell>
                    <TableCell className="text-blue-400 font-mono text-xs">{app.token}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${statusColors[app.status] || "text-gray-400"} backdrop-blur-sm`}>
                        {app.status.replace("_", " ").toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300 text-sm">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      
                      {/* UPDATED: Glass dropdown for the table */}
                      <Select
                        value={app.status}
                        onValueChange={(val) => handleStatusChange(app._id, val)}
                        disabled={updatingId === app._id}
                      >
                        <SelectTrigger className={`w-[160px] text-xs h-8 ${selectTriggerClasses}`}>
                          {updatingId === app._id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <SelectValue />
                          )}
                        </SelectTrigger>
                        <SelectContent className={selectContentClasses}>
                          {STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s} value={s} className={`text-xs ${selectItemClasses}`}>
                              {s.replace("_", " ").toUpperCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}