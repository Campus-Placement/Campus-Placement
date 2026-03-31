import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/enhanced-button"
import { Badge } from "@/components/ui/badge"
import { Building, MapPin, Calendar, DollarSign, Users, Briefcase, BookOpen, ChevronDown, ChevronUp, ExternalLink } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { getJobs } from "@/api/api"

// interface JobListing {
//   id: string
//   company: string
//   logo: string
//   position: string
//   location: string
//   salary: string
//   hiringDate: string
//   type: string
//   requirements: string[]
//   branch: string[]
// }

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
  skills: string[];
  salary: string;
  driveDate?: string;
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


// const mockJobs: JobListing[] = [
//   {
//     id: "1",
//     company: "Google",
//     logo: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
//     position: "Software Engineer",
//     location: "Bangalore",
//     salary: "₹18-25 LPA",
//     hiringDate: "2025-01-15",
//     type: "Full-time",
//     requirements: ["React", "Node.js", "Python"],
//     branch: ["CSE", "IT"]
//   },
//   {
//     id: "2",
//     company: "Microsoft",
//     logo: "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg",
//     position: "Cloud Engineer",
//     location: "Hyderabad",
//     salary: "₹15-22 LPA",
//     hiringDate: "2025-01-20",
//     type: "Full-time",
//     requirements: ["Azure", "Docker", "Kubernetes"],
//     branch: ["CSE", "IT", "ECE"]
//   },
//   {
//     id: "3",
//     company: "Amazon",
//     logo: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
//     position: "Data Scientist",
//     location: "Chennai",
//     salary: "₹20-30 LPA",
//     hiringDate: "2025-01-25",
//     type: "Full-time",
//     requirements: ["Python", "Machine Learning", "SQL"],
//     branch: ["CSE", "IT", "DS"]
//   },
//   {
//     id: "4",
//     company: "Flipkart",
//     logo: "https://logos-world.net/wp-content/uploads/2020/11/Flipkart-Logo.png",
//     position: "Frontend Developer",
//     location: "Bangalore",
//     salary: "₹12-18 LPA",
//     hiringDate: "2025-01-30",
//     type: "Full-time",
//     requirements: ["React", "JavaScript", "CSS"],
//     branch: ["CSE", "IT"]
//   },
//   {
//     id: "5",
//     company: "TCS",
//     logo: "https://logos-world.net/wp-content/uploads/2020/09/TCS-Logo.png",
//     position: "System Engineer",
//     location: "Mumbai",
//     salary: "₹3.5-4.5 LPA",
//     hiringDate: "2025-02-05",
//     type: "Full-time",
//     requirements: ["Java", "Spring Boot", "MySQL"],
//     branch: ["CSE", "IT", "ECE", "EEE"]
//   },
//   {
//     id: "6",
//     company: "Infosys",
//     logo: "https://logos-world.net/wp-content/uploads/2020/06/Infosys-Logo.png",
//     position: "Digital Specialist",
//     location: "Pune",
//     salary: "₹4-6 LPA",
//     hiringDate: "2025-02-10",
//     type: "Full-time",
//     requirements: ["Angular", "Java", "Spring"],
//     branch: ["CSE", "IT", "ECE"]
//   }
// ]

// ==================== PREP GUIDANCE DISPLAY ====================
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

export const JobListingsCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [jobs, setJobs] = useState<Job[]>([])
  const navigate = useNavigate()

  //Fetching Jobs
  useEffect(() => {
    const fetchJobs = async () => {
      const response = await getJobs()
      setJobs(response.data)
    }
    fetchJobs()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % jobs.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  const handleApply = (job: Job) => {
    navigate(`/apply?jobId=${job._id}`)
  }

  return (
    <div className="relative overflow-hidden">
      
      {/* Scrolling Container */}
      <div 
        className="flex transition-transform duration-1000 ease-in-out space-x-6"
        style={{ 
          transform: `translateX(-${currentIndex * (100 / 3)}%)`,
          width: `${(jobs.length * 100) / 3}%`
        }}
      >
        {jobs.map((job, index) => (
          <div key={job._id} className="flex-none w-1/3">
            <Card className="h-full glow-blue backdrop-blur-sm bg-card/90 hover:scale-105 transition-all duration-300 group">
              <CardContent className="p-6 space-y-4">
                
                {/* Company Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white rounded-lg p-2 flex items-center justify-center">
                      <img 
                        // src={job.logo} 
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
                      <p className="text-muted-foreground">{job.title}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-primary/20 text-primary">
                    New
                  </Badge>
                </div>

                {/* Position */}
                {/* <div className="space-y-2">
                  <h4 className="text-xl font-semibold text-foreground flex items-center space-x-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    <span>{job.position}</span>
                  </h4>
                </div> */}

                {/* Job Details */}
                {/* <div className="space-y-3">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span>{job.location}</span>
                  </div> */}
                  
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <DollarSign className="h-4 w-4 text-success" />
                    <span className="font-semibold text-success">{job.salary}</span>
                  </div>
                  
                  {/* <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4 text-warning" />
                    <span>Hiring: {new Date(job.hiringDate).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4 text-primary" />
                    <span>Branches: {job.branch.join(", ")}</span>
                  </div>
                </div> */}

                {/* Requirements */}
                <div>
                  <h5 className="text-sm font-semibold text-foreground mb-2">Required Skills:</h5>
                  <div className="flex flex-wrap gap-1">
                    {job.skills.map((req, idx) => (
                      <Badge 
                        key={idx}
                        variant="outline"
                        className="text-xs bg-primary/10 border-primary/30 text-primary"
                      >
                        {req}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Preparation Guidance */}
                <PrepGuideDisplay job={job} />

                {/* Apply Button */}
                <Button
                  variant="apply"
                  className="w-full mt-4"
                  onClick={() => handleApply(job)}
                >
                  Apply Now
                </Button>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      {/* Navigation Dots */}
      <div className="flex justify-center space-x-2 mt-8">
        {jobs.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-3 w-3 rounded-full transition-all duration-300 ${
              index === currentIndex 
                ? "bg-primary glow-blue" 
                : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
            }`}
          />
        ))}
      </div>

      {/* View All Jobs */}
      <div className="text-center mt-8">
        <Button 
          variant="outline" 
          onClick={() => navigate("/jobs")}
          className="text-primary border-primary hover:bg-primary hover:text-primary-foreground"
        >
          View All Opportunities
        </Button>
      </div>
    </div>
  )
}