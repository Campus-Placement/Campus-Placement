import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { User, FileText, Briefcase, Star, LogOut, Trophy, ExternalLink } from "lucide-react"

export function SidebarNav() {
  const [expanded, setExpanded] = useState(false)
  const navigate = useNavigate()

  const navItems = [
    {
      label: "ERP Portal",
      icon: ExternalLink,
      action: () => window.open("https://login.vardhaman.org/", "_blank"),
    },
    {
      label: "Apply",
      icon: Briefcase,
      action: () => navigate("/apply"),
    },
    {
      label: "Profile",
      icon: User,
      action: () => navigate("/profile"),
    },
    {
      label: "Status",
      icon: FileText,
      action: () => navigate("/status"),
    },
    {
      label: "Achievements",
      icon: Trophy,
      action: () => navigate("/achievements"),
    },
  ]

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("role")
    navigate("/")
  }

  return (
    <aside
      className={`fixed left-0 top-0 h-screen z-50 transition-all duration-300 ease-in-out
        ${expanded ? "w-64" : "w-20"}
        bg-gradient-to-b from-black/60 to-black/40 backdrop-blur-md
        border-r border-white/10 shadow-lg
        flex flex-col`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {/* CSS to completely hide the scrollbar while keeping functionality */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }
        .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>

      {/* Logo Section */}
      <div className="h-20 flex items-center justify-center border-b border-white/10 bg-white/5">
        <div className="flex items-center gap-3 px-4 py-2">
          {/* Replaced blue gradient with frosted glass */}
          <div className="w-8 h-8 rounded-lg bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.2)] flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-[0_0_10px_rgba(255,255,255,0.05)] backdrop-blur-md">
            W
          </div>
          {expanded && (
            <span className="text-white font-bold text-lg whitespace-nowrap transition-opacity duration-300 tracking-widest">
              WAVE 3.0
            </span>
          )}
        </div>
      </div>

      {/* Navigation Items - Added no-scrollbar class */}
      <nav className="flex-1 px-2 py-6 space-y-2 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.label}
              onClick={item.action}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-lg
                text-white/70 hover:text-white hover:bg-white/10
                transition-all duration-200 ease-in-out group relative"
              title={item.label}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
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
            </button>
          )
        })}
      </nav>

      {/* Logout Button - Bottom */}
      <div className="border-t border-white/10 px-2 py-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-lg
            text-red-400/70 hover:text-red-400 hover:bg-red-500/10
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
  )
}