import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CalendarDays, MapPin, Users, TrendingUp, Megaphone } from "lucide-react"

interface NewsItem {
  id: string
  title: string
  type: "placement" | "event" | "result" | "announcement"
  date: string
  time?: string
  location?: string
  company?: string
  description: string
  isUrgent?: boolean
  participants?: number
}

const mockNews: NewsItem[] = [
  {
    id: "1",
    title: "Google Campus Placement Drive",
    type: "placement",
    date: "2025-01-20",
    time: "10:00 AM",
    location: "Auditorium Hall",
    company: "Google",
    description: "Software Engineer positions for final year students. Eligibility: CSE/IT with 7+ CGPA",
    isUrgent: true,
    participants: 150
  },
  {
    id: "2",
    title: "Technical Symposium 2025",
    type: "event",
    date: "2025-01-25",
    time: "9:00 AM",
    location: "Engineering Block",
    description: "Annual technical fest featuring coding competitions, robotics, and innovation showcases",
    participants: 500
  },
  {
    id: "3",
    title: "Microsoft Placement Results",
    type: "result",
    date: "2025-01-15",
    company: "Microsoft",
    description: "45 students selected for various positions. Congratulations to all selected candidates!",
    participants: 45
  },
  {
    id: "4",
    title: "Industry Expert Lecture Series",
    type: "announcement",
    date: "2025-01-30",
    time: "2:00 PM",
    location: "Conference Hall",
    description: "Guest lecture on 'Future of AI in Engineering' by industry experts",
    participants: 200
  },
  {
    id: "5",
    title: "Amazon Internship Drive",
    type: "placement",
    date: "2025-02-05",
    time: "11:00 AM",
    location: "CS Department",
    company: "Amazon",
    description: "Summer internship opportunities for pre-final year students",
    participants: 100
  },
  {
    id: "6",
    title: "Hackathon 48 Hours",
    type: "event",
    date: "2025-02-10",
    time: "6:00 PM",
    location: "Computer Lab",
    description: "48-hour coding marathon with exciting prizes and industry mentorship",
    isUrgent: true,
    participants: 80
  }
]

const getTypeIcon = (type: NewsItem["type"]) => {
  switch (type) {
    case "placement":
      return <TrendingUp className="h-4 w-4" />
    case "event":
      return <CalendarDays className="h-4 w-4" />
    case "result":
      return <Users className="h-4 w-4" />
    case "announcement":
      return <Megaphone className="h-4 w-4" />
    default:
      return <CalendarDays className="h-4 w-4" />
  }
}

const getTypeColor = (type: NewsItem["type"]) => {
  switch (type) {
    case "placement":
      return "bg-primary/20 text-primary border-primary/30"
    case "event":
      return "bg-success/20 text-success border-success/30"
    case "result":
      return "bg-warning/20 text-warning border-warning/30"
    case "announcement":
      return "bg-engineering-blue/20 text-engineering-blue border-engineering-blue/30"
    default:
      return "bg-muted/20 text-muted-foreground border-muted/30"
  }
}

export const NewsBoard = () => {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % mockNews.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      
      {/* Featured News - Large Card */}
      <Card className="glow-blue backdrop-blur-sm bg-card/90 slide-in">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-gradient flex items-center space-x-2">
              <Megaphone className="h-6 w-6" />
              <span>Latest Updates</span>
            </CardTitle>
            <div className="flex space-x-2">
              {mockNews.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-2 w-8 rounded-full transition-all duration-300 ${
                    index === currentIndex 
                      ? "bg-primary" 
                      : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                />
              ))}
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="relative overflow-hidden h-40">
            <div 
              className="flex transition-transform duration-500 ease-in-out h-full"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {mockNews.map((news) => (
                <div key={news.id} className="flex-none w-full h-full">
                  <div className="flex items-start space-x-4 h-full">
                    
                    {/* Content */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge 
                            variant="outline" 
                            className={`${getTypeColor(news.type)} flex items-center space-x-1`}
                          >
                            {getTypeIcon(news.type)}
                            <span className="capitalize">{news.type}</span>
                          </Badge>
                          {news.isUrgent && (
                            <Badge variant="destructive" className="animate-pulse">
                              Urgent
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-xl font-bold text-foreground mb-2">
                          {news.title}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {news.description}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <CalendarDays className="h-4 w-4 text-primary" />
                          <span>{formatDate(news.date)}</span>
                          {news.time && <span>at {news.time}</span>}
                        </div>
                        
                        {news.location && (
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4 text-primary" />
                            <span>{news.location}</span>
                          </div>
                        )}
                        
                        {news.participants && (
                          <div className="flex items-center space-x-1">
                            <Users className="h-4 w-4 text-success" />
                            <span>{news.participants} {news.type === 'result' ? 'selected' : 'expected'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockNews.slice(0, 6).map((news, index) => (
          <Card 
            key={news.id} 
            className="hover:scale-105 transition-all duration-300 cursor-pointer slide-in"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Badge 
                  variant="outline" 
                  className={`${getTypeColor(news.type)} text-xs`}
                >
                  {news.type}
                </Badge>
                {news.isUrgent && (
                  <div className="h-2 w-2 bg-destructive rounded-full pulse-glow"></div>
                )}
              </div>
              
              <h4 className="font-semibold text-foreground text-sm leading-tight">
                {news.title}
              </h4>
              
              <div className="text-xs text-muted-foreground space-y-1">
                <div>{formatDate(news.date)}</div>
                {news.company && (
                  <div className="font-medium text-primary">{news.company}</div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}