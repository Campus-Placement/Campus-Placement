import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, Search, Eye, UserX, UserCheck } from "lucide-react"
import { adminGetStudents, adminGetStudentDetail, adminToggleStudentStatus } from "@/api/api"
import { toast } from "sonner"

interface Student {
  _id: string
  name: string
  email: string
  rollNumber: string
  isActive: boolean
  createdAt: string
}

interface StudentDetail {
  student: Student
  profile: {
    phone: string
    branch: string
    year: string
    semester: string
    cgpa: number
    backlogs: number
    skills: string[]
    achievements: string[]
    internshipDetails: string
    sectorInterest: string
  } | null
  applications: {
    _id: string
    job: { title: string; companyName: string }
    status: string
    createdAt: string
  }[]
}

// Shared Glass Styles
const glassCardClasses = "bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-[0_0_40px_rgba(0,0,0,0.5)] text-white rounded-2xl";
const dialogGlassClasses = "bg-[rgba(15,15,15,0.95)] backdrop-blur-3xl border border-[rgba(255,255,255,0.1)] shadow-[0_0_50px_rgba(0,0,0,0.7)] text-white";
const inputClasses = "bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-white focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-white transition-all";
const innerCardClasses = "p-5 bg-[rgba(255,255,255,0.02)] rounded-xl border border-[rgba(255,255,255,0.05)] shadow-inner";

// Upgraded to Glassmorphism Status Colors
const statusColors: Record<string, string> = {
  submitted: "bg-[rgba(59,130,246,0.1)] text-blue-400 border-[rgba(59,130,246,0.3)]",
  under_review: "bg-[rgba(245,158,11,0.1)] text-amber-400 border-[rgba(245,158,11,0.3)]",
  interview_scheduled: "bg-[rgba(168,85,247,0.1)] text-purple-400 border-[rgba(168,85,247,0.3)]",
  selected: "bg-[rgba(16,185,129,0.1)] text-emerald-400 border-[rgba(16,185,129,0.3)]",
  rejected: "bg-[rgba(239,68,68,0.1)] text-red-400 border-[rgba(239,68,68,0.3)]",
}

export default function AdminStudents() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null)
  const [detail, setDetail] = useState<StudentDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const fetchStudents = async (query?: string) => {
    try {
      const { data } = await adminGetStudents(query)
      setStudents(data)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load students")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchStudents() }, [])

  const handleSearch = (value: string) => {
    setSearch(value)
    if (searchTimeout) clearTimeout(searchTimeout)
    const timeout = setTimeout(() => fetchStudents(value), 400)
    setSearchTimeout(timeout)
  }

  const openDetail = async (id: string) => {
    setDetailLoading(true)
    setDetailOpen(true)
    try {
      const { data } = await adminGetStudentDetail(id)
      setDetail(data)
    } catch (error: any) {
      toast.error("Failed to load student details")
    } finally {
      setDetailLoading(false)
    }
  }

  const handleToggle = async (id: string) => {
    setTogglingId(id)
    try {
      const { data } = await adminToggleStudentStatus(id)
      toast.success(data.message)
      fetchStudents(search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to toggle status")
    } finally {
      setTogglingId(null)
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-wide">Students</h1>
          <p className="text-gray-400 mt-1">{students.length} students registered</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search by name, email, or roll number..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          className={`pl-11 h-11 rounded-xl ${inputClasses}`}
        />
      </div>

      <Card className={glassCardClasses}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-[rgba(255,255,255,0.05)] hover:bg-transparent">
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Name</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Email</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Roll Number</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Status</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs">Joined</TableHead>
                <TableHead className="text-[#9ca3af] font-semibold uppercase tracking-wider text-xs text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.length === 0 ? (
                <TableRow className="border-[rgba(255,255,255,0.05)]">
                  <TableCell colSpan={6} className="text-center text-[#9ca3af] py-12">
                    No students found
                  </TableCell>
                </TableRow>
              ) : (
                students.map((student) => (
                  <TableRow key={student._id} className="border-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                    <TableCell className="text-white font-medium">{student.name}</TableCell>
                    <TableCell className="text-gray-300">{student.email}</TableCell>
                    <TableCell className="text-gray-300 font-mono">{student.rollNumber || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${student.isActive
                        ? "bg-[rgba(16,185,129,0.1)] text-emerald-400 border-[rgba(16,185,129,0.3)]"
                        : "bg-[rgba(239,68,68,0.1)] text-red-400 border-[rgba(239,68,68,0.3)]"
                      } backdrop-blur-sm`}>
                        {student.isActive ? "Active" : "Suspended"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300 text-sm">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" className="text-cyan-400 hover:text-white hover:bg-[rgba(34,211,238,0.1)] transition-colors"
                          onClick={() => openDetail(student._id)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className={student.isActive ? "text-red-400 hover:text-white hover:bg-[rgba(239,68,68,0.2)] transition-colors" : "text-emerald-400 hover:text-white hover:bg-[rgba(16,185,129,0.2)] transition-colors"}
                          onClick={() => handleToggle(student._id)}
                          disabled={togglingId === student._id}
                        >
                          {togglingId === student._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : student.isActive ? (
                            <UserX className="h-4 w-4" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Student Detail Dialog (Frosted Glass) */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className={`${dialogGlassClasses} max-w-2xl max-h-[85vh] overflow-y-auto custom-scrollbar`}>
          <DialogHeader className="border-b border-[rgba(255,255,255,0.05)] pb-4 mb-2">
            <DialogTitle className="text-2xl font-bold tracking-wide flex items-center">
              <Eye className="mr-3 h-5 w-5 text-cyan-400" />
              Student Profile Overview
            </DialogTitle>
          </DialogHeader>
          
          {detailLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-10 w-10 text-[#9ca3af] animate-spin drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]" />
            </div>
          ) : detail ? (
            <div className="space-y-6 mt-4">
              
              {/* Basic Info */}
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-6 ${innerCardClasses}`}>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium mb-1">Full Name</p>
                  <p className="text-white text-lg font-semibold">{detail.student.name}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium mb-1">Email Address</p>
                  <p className="text-gray-200">{detail.student.email}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium mb-1">Roll Number</p>
                  <p className="text-white font-mono text-lg">{detail.student.rollNumber || "—"}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium mb-1.5">Account Status</p>
                  <Badge variant="outline" className={`${detail.student.isActive
                    ? "bg-[rgba(16,185,129,0.1)] text-emerald-400 border-[rgba(16,185,129,0.3)]"
                    : "bg-[rgba(239,68,68,0.1)] text-red-400 border-[rgba(239,68,68,0.3)]"
                  } backdrop-blur-sm px-3 py-1 font-medium`}>
                    {detail.student.isActive ? "Active" : "Suspended"}
                  </Badge>
                </div>
              </div>

              {/* Profile Details */}
              {detail.profile ? (
                <div className={`space-y-5 ${innerCardClasses}`}>
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest border-b border-[rgba(255,255,255,0.1)] pb-2">Academic Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium mb-1">Branch</p>
                      <p className="text-white font-medium">{detail.profile.branch || "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium mb-1">Overall CGPA</p>
                      <p className="text-white font-medium text-lg">{detail.profile.cgpa ? `${detail.profile.cgpa} / 10` : "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium mb-1">Year / Semester</p>
                      <p className="text-white font-medium">{detail.profile.year || "—"} <span className="text-gray-500 mx-1">/</span> {detail.profile.semester || "—"}</p>
                    </div>
                  </div>
                  {detail.profile.skills?.length > 0 && (
                    <div className="pt-2 border-t border-[rgba(255,255,255,0.05)]">
                      <p className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium mb-2">Technical Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {detail.profile.skills.map((s, i) => (
                          <Badge key={i} variant="outline" className="bg-[rgba(255,255,255,0.03)] text-gray-200 border-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.1)] transition-colors px-2.5 py-1">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className={`text-center py-6 ${innerCardClasses}`}>
                   <p className="text-[#9ca3af]">This student hasn't updated their extended profile yet.</p>
                </div>
              )}

              {/* Application History */}
              <div className={innerCardClasses}>
                <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.1)] pb-2 mb-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest">Application History</h3>
                  <span className="bg-[rgba(255,255,255,0.1)] text-white text-xs font-bold px-2 py-0.5 rounded-md">{detail.applications.length}</span>
                </div>
                
                {detail.applications.length === 0 ? (
                  <p className="text-[#9ca3af] text-sm text-center py-4">No applications submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {detail.applications.map((app) => (
                      <div key={app._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] rounded-xl hover:bg-[rgba(255,255,255,0.04)] transition-colors gap-3">
                        <div>
                          <p className="text-white font-bold">{app.job?.title}</p>
                          <p className="text-[#9ca3af] text-sm mt-0.5">{app.job?.companyName}</p>
                        </div>
                        <Badge variant="outline" className={`${statusColors[app.status] || "text-gray-400"} px-3 py-1 font-medium tracking-wide backdrop-blur-sm self-start sm:self-auto`}>
                          {app.status.replace("_", " ").toUpperCase()}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}