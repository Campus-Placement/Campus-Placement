import { useState, useRef } from "react"
import { Button } from "@/components/ui/button" 
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Robot3D } from "@/components/Robot3D"
import { EngineeringObjects } from "@/components/EngineeringObjects"
import { ResumeUploadSection } from "@/components/ResumeUploadSection"
import { JobListingsCarousel } from "@/components/JobListingsCarousel"
import { NewsBoard } from "@/components/NewsBoard"
import { SidebarNav } from "@/components/SidebarNav"
import Footer from "@/components/Footer"
import { Star, Briefcase, Trophy } from "lucide-react"
import { useNavigate } from "react-router-dom"

// ==================== BACKGROUND & PARTICLES ====================
const BACKGROUND_IMAGE_URL = "/profile.jpg";

function Background() {
  return (
    <>
      <div 
        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${BACKGROUND_IMAGE_URL}')` }}
      />
      <div className="fixed inset-0 z-[-1] bg-black/60" /> 
    </>
  );
}

function Particles() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {Array.from({ length: 30 }).map((_, i) => (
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

export default function Home() {
  const navigate = useNavigate()
  const resumeRef = useRef<HTMLDivElement>(null)

  const scrollToResume = () => {
    resumeRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      {/* BULLETPROOF MASTER CSS OVERRIDE */}
      <style dangerouslySetInnerHTML={{ __html: `
        /* 1. Force strict monochrome glass on all buttons */
        .glass-override button {
          background: transparent !important;
          border: 1px solid rgba(255, 255, 255, 0.3) !important;
          color: #e5e7eb !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          border-radius: 0.125rem !important;
          box-shadow: none !important;
          backdrop-filter: blur(8px) !important;
        }
        .glass-override button:hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
          border-color: rgba(255, 255, 255, 0.5) !important;
        }

        /* Preserve golden tint specifically for the Achievements button */
        .glass-override button.golden-btn {
          border-color: rgba(234, 179, 8, 0.4) !important;
          color: rgb(234, 179, 8) !important;
        }
        .glass-override button.golden-btn:hover {
          background: rgba(234, 179, 8, 0.1) !important;
          border-color: rgba(234, 179, 8, 0.6) !important;
        }

        /* -----------------------------------------------------------------
           2. AGGRESSIVE OVERRIDES FOR OPAQUE CARDS & BLUE TEXT (WILDCARDS)
           ----------------------------------------------------------------- */
        
        /* Force ALL opaque backgrounds (Shadcn cards, gray panels) into frosted glass */
        .glass-override .bg-card,
        .glass-override .bg-background,
        .glass-override [class*="bg-gray-"],
        .glass-override [class*="bg-slate-"],
        .glass-override [class*="bg-zinc-"],
        .glass-override [class*="bg-neutral-"],
        .glass-override [class*="bg-[#"] {
            background: rgba(10, 10, 10, 0.3) !important;
            backdrop-filter: blur(16px) !important;
            -webkit-backdrop-filter: blur(16px) !important;
            border-color: rgba(255, 255, 255, 0.08) !important;
            box-shadow: 0 0 40px rgba(0, 0, 0, 0.5) !important;
        }

        /* Strip away ANY blue text (e.g., text-blue-400, text-blue-600) and replace with white */
        .glass-override [class*="text-blue-"],
        .glass-override .text-primary {
            color: #ffffff !important;
        }

        /* Strip away ANY blue border (dashed upload zones) and replace with subtle white */
        .glass-override [class*="border-blue-"],
        .glass-override .border-primary {
            border-color: rgba(255, 255, 255, 0.2) !important;
        }
      `}} />

      {/* Sidebar Navigation */}
      <SidebarNav />

      {/* Main Content Wrapper */}
      <div className="min-h-screen relative font-[Poppins] text-white overflow-x-hidden pl-0 sm:pl-20">
        <Background />
        <Particles />
        <EngineeringObjects className="absolute inset-0 z-0 opacity-60" />

        {/* The glass-override class activates the strict CSS above */}
        <main className="relative z-10 glass-override">
        
        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center py-20 relative">
          <div className="container mx-auto px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              
              {/* Left Side - Content */}
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="space-y-6">
                  <h1 className="text-5xl lg:text-7xl font-black tracking-widest text-white drop-shadow-[0_0_25px_rgba(255,255,255,0.3)] leading-tight">
                    WAVE 3.0<br />CAMPUS<br />PORTAL
                  </h1>
                  
                  <div className="space-y-4 text-2xl lg:text-3xl font-light tracking-wide">
                    <p className="text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.4)]">Learn to Earn</p>
                    <p className="text-blue-400 drop-shadow-[0_0_10px_rgba(96,165,250,0.4)]" style={{ animationDelay: '1s' }}>
                      Earn to Live
                    </p>
                    <p className="text-purple-400 drop-shadow-[0_0_10px_rgba(192,132,252,0.4)]" style={{ animationDelay: '2s' }}>
                      Live for Success
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 flex-wrap pt-4">
                  <Button 
                    size="lg"
                    onClick={scrollToResume}
                    className="flex items-center space-x-3 px-8 py-7"
                  >
                    <Star className="h-4 w-4" />
                    <span>Build Your Resume</span>
                  </Button>
                  
                  <Button 
                    size="lg"
                    onClick={() => navigate("/apply")}
                    className="flex items-center space-x-3 px-8 py-7"
                  >
                    <Briefcase className="h-4 w-4" />
                    <span>Explore Opportunities</span>
                  </Button>

                  <Button 
                    size="lg"
                    onClick={() => navigate("/achievements")}
                    className="flex items-center space-x-3 px-8 py-7 golden-btn"
                  >
                    <Trophy className="h-4 w-4" />
                    <span>Campus Achievements</span>
                  </Button>
                </div>
              </div>

              {/* Right Side - Robot */}
              <div className="flex justify-center lg:justify-end animate-in fade-in slide-in-from-right-8 duration-1000" style={{ animationDelay: '0.2s' }}>
                <Robot3D className="scale-110 drop-shadow-[0_0_30px_rgba(59,130,246,0.3)]" />
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-[rgba(255,255,255,0.1)] to-transparent" />

        {/* Resume Section */}
        <section ref={resumeRef} className="py-24 relative">
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-white drop-shadow-md mb-4 tracking-tight">
                AI-Powered Resume Builder
              </h2>
              <p className="text-lg text-[#9ca3af] font-light tracking-wide max-w-2xl mx-auto">
                Upload your resume and let our AI create a professional resume card with ratings and insights.
              </p>
            </div>
            
            <ResumeUploadSection />
          </div>
        </section>

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-[rgba(255,255,255,0.1)] to-transparent" />

        {/* Job Listings Section */}
        <section className="py-24 relative">
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-white drop-shadow-md mb-4 tracking-tight">
                Placement Opportunities
              </h2>
              <p className="text-lg text-[#9ca3af] font-light tracking-wide max-w-2xl mx-auto">
                Discover exciting career opportunities tailored to your skills.
              </p>
            </div>
            
            <JobListingsCarousel />
          </div>
        </section>

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-[rgba(255,255,255,0.1)] to-transparent" />

        {/* News Board Section */}
        <section className="py-24 relative">
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-white drop-shadow-md mb-4 tracking-tight">
                Latest Updates
              </h2>
              <p className="text-lg text-[#9ca3af] font-light tracking-wide max-w-2xl mx-auto">
                Stay informed about placement drives, hackathons, and campus events.
              </p>
            </div>
            
            <NewsBoard />
          </div>
        </section>
      </main>

        {/* Footer */}
        <div className="relative z-20 bg-[rgba(10,10,10,0.8)] backdrop-blur-xl border-t border-[rgba(255,255,255,0.05)]">
          <Footer />
        </div>
      </div>
    </>
  )
}