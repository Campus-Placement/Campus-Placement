import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/enhanced-button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { DollarSign, Briefcase, MapPin, Calendar, Search, ArrowLeft, BookOpen, ChevronDown, ChevronUp, ExternalLink } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { getJobs } from "@/api/api"
import Footer from "@/components/Footer"

type PrepSection = {
  topics?: string[];
  leetcodeLinks?: string[];
  resources?: string[];
  tips?: string[];
};

type Job = {
  _id: string;
  companyName: string;
  title: string;
  description: string;
  skills: string[];
  salary: string;
  location: string;
  deadline?: string;
  driveDate?: string;
  eligibleBranches?: string[];
  minCGPA?: number;
  prepFull?: PrepSection;
  prepMedium?: PrepSection;
  prepQuick?: PrepSection;
};

function getActivePrepGuide(job: Job): { section: PrepSection | null; label: string; color: string; daysLeft: number | null } {
  if (!job.driveDate) return { section: null, label: "", color: "", daysLeft: null };
  const days = Math.ceil((new Date(job.driveDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { section: null, label: "Drive completed", color: "text-gray-500", daysLeft: days };
  if (days < 5) return { section: job.prepQuick || null, label: "Quick Revision Guide", color: "text-red-400", daysLeft: days };
  if (days <= 10) return { section: job.prepMedium || null, label: "Medium Preparation Guide", color: "text-yellow-400", daysLeft: days };
  return { section: job.prepFull || null, label: "Full Preparation Guide", color: "text-green-400", daysLeft: days };
}

function hasPrepContent(section: PrepSection | null): boolean {
  if (!section) return false;
  return (section.topics?.length || 0) + (section.leetcodeLinks?.length || 0) + (section.resources?.length || 0) + (section.tips?.length || 0) > 0;
}

function PrepGuideDisplay({ job }: { job: Job }) {
  const [expanded, setExpanded] = useState(false)
  const guide = getActivePrepGuide(job)

  if (!guide.section || !hasPrepContent(guide.section)) return null

  return (
    <div className="border border-primary/20 rounded-lg overflow-hidden">
      <button
        onClick={(e) => { e.stopPropagation(); setExpanded(!expanded) }}
        className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold ${guide.color} bg-primary/5 hover:bg-primary/10 transition-colors`}
      >
        <span className="flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5" />
          {guide.label} {guide.daysLeft !== null && guide.daysLeft >= 0 && `(${guide.daysLeft}d left)`}
        </span>
        {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>
      {expanded && (
        <div className="px-3 py-2 space-y-2 text-xs bg-background/50">
          {guide.section!.topics && guide.section!.topics.length > 0 && (
            <div>
              <p className="font-semibold text-foreground mb-1">Topics:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                {guide.section!.topics.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
          )}
          {guide.section!.leetcodeLinks && guide.section!.leetcodeLinks.length > 0 && (
            <div>
              <p className="font-semibold text-foreground mb-1">Practice Links:</p>
              <ul className="space-y-0.5">
                {guide.section!.leetcodeLinks.map((link, i) => (
                  <li key={i}>
                    <a href={link} target="_blank" rel="noopener noreferrer"
                      className="text-blue-400 hover:underline flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" />{link.length > 50 ? link.slice(0, 50) + "..." : link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {guide.section!.resources && guide.section!.resources.length > 0 && (
            <div>
              <p className="font-semibold text-foreground mb-1">Resources:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                {guide.section!.resources.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
          )}
          {guide.section!.tips && guide.section!.tips.length > 0 && (
            <div>
              <p className="font-semibold text-foreground mb-1">Tips:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                {guide.section!.tips.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await getJobs()
        setJobs(response.data)
      } catch (err) {
        console.error("Failed to fetch jobs:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchJobs()
  }, [])

  const filtered = jobs.filter((job) => {
    const q = search.toLowerCase()
    return (
      job.companyName.toLowerCase().includes(q) ||
      job.title.toLowerCase().includes(q) ||
      job.skills.some((s) => s.toLowerCase().includes(q))
    )
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary">
      {/* Header */}
      <header className="bg-card/90 backdrop-blur-md border-b border-primary/20 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/home")}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <h1 className="text-2xl font-bold text-primary">All Opportunities</h1>
          </div>
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by company, role, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">No Opportunities Found</h2>
            <p className="text-muted-foreground">
              {search ? "Try a different search term." : "No jobs have been posted yet. Check back soon!"}
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">{filtered.length} opportunit{filtered.length === 1 ? "y" : "ies"} found</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((job) => {
                const guide = getActivePrepGuide(job)
                return (
                  <Card key={job._id} className="h-full glow-blue backdrop-blur-sm bg-card/90 hover:scale-[1.02] transition-all duration-300 group">
                    <CardContent className="p-6 space-y-4">
                      {/* Company Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-white rounded-lg p-2 flex items-center justify-center">
                            <img
                              alt={job.companyName}
                              className="w-8 h-8 object-contain"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.src = `https://ui-avatars.com/api/?name=${job.companyName}&background=1e40af&color=ffffff`
                              }}
                            />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                              {job.companyName}
                            </h3>
                            <p className="text-muted-foreground text-sm">{job.title}</p>
                          </div>
                        </div>
                        {guide.daysLeft !== null && guide.daysLeft >= 0 && (
                          <Badge variant="secondary" className={`${guide.color} bg-primary/10 text-xs`}>
                            {guide.daysLeft}d left
                          </Badge>
                        )}
                      </div>

                      {/* Details */}
                      <div className="space-y-2">
                        {job.location && (
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4 text-primary" />
                            <span>{job.location}</span>
                          </div>
                        )}
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <DollarSign className="h-4 w-4 text-success" />
                          <span className="font-semibold text-success">{job.salary}</span>
                        </div>
                        {job.driveDate && (
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4 text-warning" />
                            <span>Drive: {new Date(job.driveDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      {job.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{job.description}</p>
                      )}

                      {/* Skills */}
                      <div>
                        <h5 className="text-sm font-semibold text-foreground mb-2">Required Skills:</h5>
                        <div className="flex flex-wrap gap-1">
                          {job.skills.map((skill, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="text-xs bg-primary/10 border-primary/30 text-primary"
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Eligible Branches */}
                      {job.eligibleBranches && job.eligibleBranches.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">Branches: </span>
                          {job.eligibleBranches.join(", ")}
                        </div>
                      )}

                      {/* Min CGPA */}
                      {job.minCGPA !== undefined && job.minCGPA > 0 && (
                        <div className="text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">Min CGPA: </span>
                          {job.minCGPA}
                        </div>
                      )}

                      {/* Prep Guide */}
                      <PrepGuideDisplay job={job} />

                      {/* Apply Button */}
                      <Button
                        variant="apply"
                        className="w-full mt-4"
                        onClick={() => navigate(`/apply?jobId=${job._id}`)}
                      >
                        Apply Now
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}
