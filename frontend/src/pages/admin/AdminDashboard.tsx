import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, FileText, Users, Award, Loader2 } from "lucide-react"
import { adminGetAnalytics } from "@/api/api"
import { toast } from "sonner"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

interface Analytics {
  totalJobs: number
  totalApplications: number
  totalStudents: number
  selectedCount: number
  branchWiseStats: { _id: string; count: number }[]
  mostAppliedJob: { jobInfo: { title: string; companyName: string }; count: number } | null
  monthlyTrends: { _id: { year: number; month: number }; count: number }[]
  statusDistribution: { _id: string; count: number }[]
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]
const STATUS_COLORS: Record<string, string> = {
  submitted: "#3b82f6",
  under_review: "#f59e0b",
  interview_scheduled: "#8b5cf6",
  selected: "#10b981",
  rejected: "#ef4444",
}

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await adminGetAnalytics()
        setAnalytics(data)
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to load analytics")
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-12 w-12 text-blue-400 animate-spin" />
      </div>
    )
  }

  if (!analytics) return null

  const trendData = analytics.monthlyTrends.map((t) => ({
    name: `${monthNames[t._id.month - 1]} ${t._id.year}`,
    applications: t.count,
  }))

  const statusData = analytics.statusDistribution.map((s) => ({
    name: s._id.replace("_", " ").toUpperCase(),
    value: s.count,
    color: STATUS_COLORS[s._id] || "#6b7280",
  }))

  const statCards = [
    { label: "Total Jobs", value: analytics.totalJobs, icon: Briefcase, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "Applications", value: analytics.totalApplications, icon: FileText, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Students", value: analytics.totalStudents, icon: Users, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "Selected", value: analytics.selectedCount, icon: Award, color: "text-purple-400", bg: "bg-purple-500/10" },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-1">Overview of campus placement activity</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Card key={stat.label} className="bg-gray-900 border-gray-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">{stat.label}</p>
                  <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white text-lg">Monthly Application Trends</CardTitle>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", color: "#fff" }}
                  />
                  <Bar dataKey="applications" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-12">No application data yet</p>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white text-lg">Application Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="60%" height={300}>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                      {statusData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", color: "#fff" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {statusData.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                      <span className="text-gray-300">{s.name}: {s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-12">No application data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Branch-wise + Most Applied */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white text-lg">Branch-wise Students</CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.branchWiseStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={analytics.branchWiseStats.map((b) => ({ name: b._id, students: b.count }))} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                  <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={12} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px", color: "#fff" }}
                  />
                  <Bar dataKey="students" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500 text-center py-12">No branch data available</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white text-lg">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {analytics.mostAppliedJob ? (
              <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                <p className="text-xs text-gray-400 uppercase tracking-wide">Most Applied Job</p>
                <p className="text-white font-semibold mt-1">{analytics.mostAppliedJob.jobInfo.title}</p>
                <p className="text-gray-400 text-sm">{analytics.mostAppliedJob.jobInfo.companyName}</p>
                <p className="text-blue-400 text-sm mt-1">{analytics.mostAppliedJob.count} applications</p>
              </div>
            ) : (
              <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
                <p className="text-gray-500">No applications yet</p>
              </div>
            )}
            <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
              <p className="text-xs text-gray-400 uppercase tracking-wide">Selection Rate</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">
                {analytics.totalApplications > 0
                  ? ((analytics.selectedCount / analytics.totalApplications) * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
