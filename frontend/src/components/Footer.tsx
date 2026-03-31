import { Briefcase, Mail, Phone, MapPin, ExternalLink, Github, Linkedin, Twitter, Instagram, ChevronRight, Zap } from "lucide-react"
import { Link } from "react-router-dom"

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="relative bg-card/95 backdrop-blur-md border-t border-primary/20 overflow-hidden">
      {/* Animated glow line at top */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse" />

      {/* Floating particles background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-[10%] w-1 h-1 bg-primary/30 rounded-full animate-ping" style={{ animationDuration: "3s" }} />
        <div className="absolute top-20 left-[30%] w-1.5 h-1.5 bg-primary/20 rounded-full animate-ping" style={{ animationDuration: "4s", animationDelay: "1s" }} />
        <div className="absolute top-16 right-[20%] w-1 h-1 bg-primary/25 rounded-full animate-ping" style={{ animationDuration: "3.5s", animationDelay: "0.5s" }} />
        <div className="absolute bottom-20 left-[60%] w-1.5 h-1.5 bg-primary/20 rounded-full animate-ping" style={{ animationDuration: "5s", animationDelay: "2s" }} />
        <div className="absolute bottom-10 right-[40%] w-1 h-1 bg-primary/30 rounded-full animate-ping" style={{ animationDuration: "4.5s", animationDelay: "1.5s" }} />
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 container mx-auto px-6 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">

          {/* Brand Column */}
          <div className="lg:col-span-1 space-y-6">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div className="absolute -inset-1 rounded-lg bg-primary/20 blur-sm -z-10" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">WAVE 3.0</h2>
                <p className="text-[10px] font-medium text-primary tracking-widest uppercase">Campus Portal</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Empowering students to bridge the gap between campus and career. Your one-stop platform for placements, internships, and professional growth.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              {[
                { icon: Linkedin, href: "#", label: "LinkedIn" },
                { icon: Instagram, href: "#", label: "Instagram" },
                { icon: Twitter, href: "#", label: "Twitter" },
                { icon: Github, href: "#", label: "GitHub" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="group w-9 h-9 rounded-lg bg-secondary/80 border border-border hover:border-primary/50 flex items-center justify-center transition-all duration-300 hover:bg-primary/10 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-0.5"
                >
                  <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              Quick Links
            </h3>
            <ul className="space-y-3">
              {[
                { label: "Home", to: "/home" },
                { label: "All Opportunities", to: "/jobs" },
                { label: "Apply for Jobs", to: "/apply" },
                { label: "My Profile", to: "/profile" },
                { label: "Application Status", to: "/status" },
                { label: "Achievements", to: "/achievements" },
              ].map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    <ChevronRight className="h-3 w-3 text-primary/0 group-hover:text-primary transition-all duration-200 -ml-1 group-hover:ml-0" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              Resources
            </h3>
            <ul className="space-y-3">
              {[
                { label: "Placement Guidelines", href: "#" },
                { label: "Resume Templates", href: "#" },
                { label: "Interview Preparation", href: "#" },
                { label: "Company Insights", href: "#" },
                { label: "FAQs", href: "#" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    <ChevronRight className="h-3 w-3 text-primary/0 group-hover:text-primary transition-all duration-200 -ml-1 group-hover:ml-0" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              Contact Us
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="mt-0.5 w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground leading-relaxed">
                  Vardhaman College of Engineering, Shamshabad, Hyderabad
                </span>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <a href="mailto:placements@vardhaman.org" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  placements@vardhaman.org
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <Phone className="h-4 w-4 text-primary" />
                </div>
                <a href="tel:+919876543210" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <ExternalLink className="h-4 w-4 text-primary" />
                </div>
                <a
                  href="https://login.vardhaman.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  ERP Portal
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { value: "500+", label: "Students Placed" },
            { value: "100+", label: "Partner Companies" },
            { value: "25 LPA", label: "Highest Package" },
            { value: "95%", label: "Placement Rate" },
          ].map(({ value, label }) => (
            <div
              key={label}
              className="group text-center p-4 rounded-xl bg-secondary/50 border border-border hover:border-primary/30 transition-all duration-300 hover:bg-primary/5"
            >
              <p className="text-2xl font-bold text-primary group-hover:scale-110 transition-transform duration-300">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center">
            <div className="px-4 bg-card/95">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                <div className="w-2 h-2 rounded-full bg-primary" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>&copy; {currentYear} WAVE 3.0 Campus Portal. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <span className="text-red-400 animate-pulse text-sm">&#9829;</span>
            <span>by</span>
            <span className="text-primary font-semibold">TEAM CODEONIX</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <span className="text-border">|</span>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
            <span className="text-border">|</span>
            <a href="#" className="hover:text-primary transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
