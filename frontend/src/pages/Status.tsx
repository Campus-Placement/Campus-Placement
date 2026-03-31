import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, User, FileText, Loader2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
// CORRECTED: Using a standard relative path to resolve the import error.
import { getApplicationByToken } from "../api/api"; 

// ==================== BACKGROUND & PARTICLES ====================
const BACKGROUND_IMAGE_URL = "/profile.jpg";

function Background() {
  return (
    <>
      <div 
        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${BACKGROUND_IMAGE_URL}')` }}
      />
      <div className="fixed inset-0 z-[-1] bg-black/40" />
    </>
  );
}

function Particles() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {Array.from({ length: 20 }).map((_, i) => (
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

const LoadingSpinner = () => (
    <div className="py-20 relative flex flex-col items-center justify-center font-[Poppins]">
        <div className="relative z-10 flex flex-col items-center">
          <Loader2 className="h-12 w-12 animate-spin text-[#9ca3af] mb-4 drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]" />
          <p className="text-[#9ca3af] tracking-widest uppercase text-sm font-medium">Searching Application...</p>
        </div>
    </div>
);

export default function Status() {
  // --- PRESERVED LOGIC ---
  const [searchToken, setSearchToken] = useState("");
  const [applicationStatus, setApplicationStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token');

  const handleSearch = async (tokenToSearch: string) => {
    if (!tokenToSearch) {
      toast.error("Please enter an application token.");
      return;
    }
    setLoading(true);
    setApplicationStatus(null);
    try {
      const { data } = await getApplicationByToken(tokenToSearch);
      setApplicationStatus(data);
      toast.success("Application status found!");
    } catch (error: any) {
      const message = error.response?.data?.message || "Application not found.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tokenFromUrl) {
      setSearchToken(tokenFromUrl);
      handleSearch(tokenFromUrl);
    }
  }, [tokenFromUrl]);

  // --- PRESERVED UTILS WITH UPDATED GLASS COLORS ---
  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "selected": return "bg-[rgba(34,197,94,0.1)] text-green-400 border-[rgba(34,197,94,0.3)] shadow-[0_0_10px_rgba(34,197,94,0.1)]";
      case "under_review": return "bg-[rgba(234,179,8,0.1)] text-yellow-400 border-[rgba(234,179,8,0.3)] shadow-[0_0_10px_rgba(234,179,8,0.1)]";
      case "interview_scheduled": return "bg-[rgba(56,189,248,0.1)] text-sky-400 border-[rgba(56,189,248,0.3)] shadow-[0_0_10px_rgba(56,189,248,0.1)]";
      case "rejected": return "bg-[rgba(239,68,68,0.1)] text-red-400 border-[rgba(239,68,68,0.3)] shadow-[0_0_10px_rgba(239,68,68,0.1)]";
      default: return "bg-[rgba(156,163,175,0.1)] text-[#9ca3af] border-[#9ca3af] shadow-[0_0_10px_rgba(156,163,175,0.1)]";
    }
  };

  const formatStatus = (status: string) => {
    return status?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  // Common styles
  const glassCardClasses = "bg-[rgba(10,10,10,0.3)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] shadow-[0_0_40px_rgba(0,0,0,0.5)] text-white rounded-2xl";
  const inputClasses = "bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-white focus-visible:ring-offset-0 focus-visible:ring-1 focus-visible:ring-[#9ca3af]";

  return (
    <div className="min-h-screen relative font-[Poppins] text-white overflow-x-hidden pb-12">
      <Background />
      <Particles />

      <div className="relative z-10 p-8 max-w-7xl mx-auto">
        
        {/* Header - Back Button on Left */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 bg-[rgba(10,10,10,0.2)] p-6 rounded-2xl border border-[rgba(255,255,255,0.05)] backdrop-blur-md">
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/home'} 
              className="bg-[rgba(156,163,175,0.1)] border border-[#9ca3af] text-[#9ca3af] hover:text-white hover:bg-[rgba(156,163,175,0.2)] backdrop-blur-md rounded-lg transition-all"
            >
                back
            </Button>

            <div className="text-right">
              <h1 className="text-3xl font-black tracking-widest text-white drop-shadow-[0_0_15px_rgba(156,163,175,0.5)]">
                WAVE 3.0
              </h1>
              <p className="text-[#9ca3af] tracking-wide font-light text-sm mt-1">Application Tracker</p>
            </div>
        </header>
        
        {/* Title Area */}
        <div className="text-center mb-14">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-3 drop-shadow-md">Track Status</h1>
          <p className="text-lg text-[#9ca3af] font-light tracking-wide">Enter your unique token to check your progress</p>
        </div>

        {/* Search Card */}
        <Card className={`${glassCardClasses} max-w-2xl mx-auto mb-12`}>
          <CardHeader>
              <CardTitle className="flex items-center text-xl font-semibold"><Search className="mr-3 h-5 w-5 text-[#9ca3af]" /> Search Application</CardTitle>
              <CardDescription className="text-gray-400 mt-1">Enter your application token to securely retrieve your status.</CardDescription>
          </CardHeader>
          <CardContent>
              <form onSubmit={(e) => { e.preventDefault(); handleSearch(searchToken); }} className="flex space-x-3 mt-2">
                  <Input 
                    placeholder="Enter token..." 
                    value={searchToken} 
                    onChange={(e) => setSearchToken(e.target.value.toUpperCase())} 
                    className={inputClasses}
                  />
                  <Button type="submit" className="bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] text-white hover:bg-[rgba(255,255,255,0.2)] backdrop-blur-md transition-all">
                    Search
                  </Button>
              </form>
          </CardContent>
        </Card>

        {loading && <LoadingSpinner />}

        {/* Results Card */}
        {applicationStatus && !loading && (
          <Card className={`${glassCardClasses} max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500`}>
            <CardHeader className="border-b border-[rgba(255,255,255,0.05)] pb-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <CardTitle className="text-2xl font-semibold tracking-wide flex items-center">
                  <FileText className="mr-3 h-6 w-6 text-[#9ca3af]" />
                  Application Details
                </CardTitle>
                <Badge variant="outline" className={`${getStatusColor(applicationStatus.status)} px-4 py-1.5 text-sm font-medium tracking-wide`}>
                  {formatStatus(applicationStatus.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-[rgba(255,255,255,0.02)] p-4 rounded-xl border border-[rgba(255,255,255,0.05)]">
                  <span className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium">Token ID</span>
                  <div className="font-mono text-lg text-blue-400 mt-1">{applicationStatus.token}</div>
                </div>
                <div className="bg-[rgba(255,255,255,0.02)] p-4 rounded-xl border border-[rgba(255,255,255,0.05)]">
                  <span className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium">Current Status</span>
                  <div className="text-lg text-white mt-1">{formatStatus(applicationStatus.status)}</div>
                </div>
                <div className="bg-[rgba(255,255,255,0.02)] p-4 rounded-xl border border-[rgba(255,255,255,0.05)]">
                  <span className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium">Company</span>
                  <div className="text-lg text-white mt-1">{applicationStatus.job?.companyName || "Company Name Unavailable"}</div>
                </div>
                <div className="bg-[rgba(255,255,255,0.02)] p-4 rounded-xl border border-[rgba(255,255,255,0.05)]">
                  <span className="text-xs uppercase tracking-widest text-[#9ca3af] font-medium">Position</span>
                  <div className="text-lg text-white mt-1">{applicationStatus.job?.title || applicationStatus.jobTitle || "Role Unavailable"}</div>
                </div>
              </div>
              
              <div className="w-full h-px bg-[rgba(255,255,255,0.05)] my-8" />
              
              <h3 className="text-xl font-semibold mb-6 flex items-center">
                <User className="mr-3 h-5 w-5 text-[#9ca3af]" />
                Student Profile (at Application Time)
              </h3>
              
              {applicationStatus.profile ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(applicationStatus.profile).map(([key, value]) => {
                    // skip mongo ID or internal fields if any
                    if(key === '_id' || key === '__v') return null;
                    
                    return (
                      <div key={key} className="flex flex-col mb-2">
                        <span className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                          {key.replace(/([A-Z])/g, " $1")}
                        </span>
                        <div className="text-sm text-gray-200 bg-[rgba(255,255,255,0.02)] p-3 rounded-lg border border-[rgba(255,255,255,0.03)] break-all">
                          {Array.isArray(value) ? value.join(', ') : (value as any)?.toString() || "—"}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 border border-dashed border-[rgba(255,255,255,0.1)] rounded-xl">
                  <FileText className="h-8 w-8 text-gray-600 mb-3" />
                  <p className="text-gray-400">No profile data available for this application.</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}