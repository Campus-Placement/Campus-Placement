import { useState } from "react"
import { Outlet, NavLink, useNavigate } from "react-router-dom"
import { LayoutDashboard, Briefcase, FileText, Users, LogOut, Trophy } from "lucide-react"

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

const navItems = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/jobs", icon: Briefcase, label: "Jobs" },
  { to: "/admin/apps", icon: FileText, label: "Applications" },
  { to: "/admin/students", icon: Users, label: "Students" },
  { to: "/achievements", icon: Trophy, label: "Achievements" },
]

export default function AdminLayout() {
  const [expanded, setExpanded] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("role")
    navigate("/")
  }

  return (
    <div className="min-h-screen relative font-[Poppins] text-white overflow-x-hidden pl-0 sm:pl-20">
      <Background />
      <Particles />

      {/* ==================== MASTER CSS OVERRIDE FOR ADMIN PAGES ==================== */}
      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        /* 1. Force strict monochrome glass on buttons */
        .glass-override button {
          background: rgba(255, 255, 255, 0.02) !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          color: #e5e7eb !important;
          border-radius: 0.25rem !important;
          box-shadow: none !important;
          backdrop-filter: blur(8px) !important;
        }
        .glass-override button:hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
          border-color: rgba(255, 255, 255, 0.5) !important;
        }

        /* 2. Aggressive overrides for opaque cards, tables, and dialogs */
        .glass-override .bg-card,
        .glass-override .bg-background,
        .glass-override [class*="bg-gray-"],
        .glass-override [class*="bg-slate-"] {
            background: rgba(10, 10, 10, 0.3) !important;
            backdrop-filter: blur(16px) !important;
            -webkit-backdrop-filter: blur(16px) !important;
            border-color: rgba(255, 255, 255, 0.08) !important;
            box-shadow: 0 0 20px rgba(0, 0, 0, 0.3) !important;
        }
        
        /* 3. Fix inputs to look glassy */
        .glass-override input, .glass-override textarea, .glass-override select {
            background: rgba(255,255,255,0.05) !important;
            border: 1px solid rgba(255,255,255,0.1) !important;
            color: white !important;
        }
        .glass-override input:focus, .glass-override textarea:focus {
            border-color: rgba(255,255,255,0.3) !important;
            outline: none !important;
            box-shadow: none !important;
        }
        
        /* Strip out hardcoded blue text */
        .glass-override [class*="text-blue-400"] { color: #e5e7eb !important; }
        
        /* Strip the gradient from the title */
        .glass-override h1.bg-gradient-to-r {
            background: none !important;
            -webkit-text-fill-color: white !important;
            color: white !important;
        }
      `}} />

      {/* ==================== EXPANDABLE SIDEBAR ==================== */}
      <aside
        className={`fixed left-0 top-0 h-screen z-50 transition-all duration-300 ease-in-out
          ${expanded ? "w-64" : "w-20"}
          bg-gradient-to-b from-black/60 to-black/40 backdrop-blur-md
          border-r border-white/10 shadow-lg
          flex flex-col`}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        {/* Logo Section */}
        <div className="h-20 flex items-center justify-center border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="w-8 h-8 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.2)] flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-[0_0_10px_rgba(255,255,255,0.05)] backdrop-blur-md">
              W
            </div>
            {expanded && (
              <span className="text-white font-bold text-lg whitespace-nowrap transition-opacity duration-300 tracking-widest">
                ADMIN
              </span>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-2 py-6 space-y-2 overflow-y-auto no-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/admin"}
              className={({ isActive }) =>
                `w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 ease-in-out group relative ${
                  isActive 
                    ? "bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] text-white shadow-[0_0_10px_rgba(255,255,255,0.05)]" 
                    : "text-white/70 hover:text-white hover:bg-white/10 border border-transparent"
                }`
              }
              title={item.label}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {expanded && (
                <span className="text-sm font-medium whitespace-nowrap transition-opacity duration-300">
                  {item.label}
                </span>
              )}
              {!expanded && (
                <div className="absolute left-24 bg-black/80 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap border border-white/20">
                  {item.label}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="border-t border-white/10 px-2 py-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-lg
              text-red-400/70 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20
              transition-all duration-200 ease-in-out group relative"
            title="Logout"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {expanded && (
              <span className="text-sm font-medium whitespace-nowrap transition-opacity duration-300">
                Logout
              </span>
            )}
            {!expanded && (
              <div className="absolute left-24 bg-black/80 backdrop-blur-md text-red-400 text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap border border-white/20">
                Logout
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* ==================== MAIN CONTENT WRAPPER ==================== */}
      <main className="relative z-10 glass-override flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}