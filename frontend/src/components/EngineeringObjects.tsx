import { Settings, Cpu, Zap, Wrench, Cog } from "lucide-react"

interface EngineeringObjectsProps {
  className?: string
}

export const EngineeringObjects = ({ className = "" }: EngineeringObjectsProps) => {
  return (
    <div className={`relative ${className}`}>
      {/* Floating Gears */}
      <Settings className="absolute top-10 left-10 h-8 w-8 text-primary/30 rotate-gear" />
      <Cog className="absolute top-32 right-20 h-12 w-12 text-primary/20 rotate-gear" style={{ animationDelay: '1s' }} />
      <Settings className="absolute bottom-20 left-1/4 h-6 w-6 text-primary/40 rotate-gear" style={{ animationDelay: '2s' }} />
      
      {/* Floating Circuit Elements */}
      <Cpu className="absolute top-1/4 right-10 h-10 w-10 text-primary-glow/30 float-animation" />
      <Zap className="absolute bottom-1/3 right-1/3 h-8 w-8 text-warning/40 pulse-glow" />
      <Wrench className="absolute top-1/2 left-16 h-6 w-6 text-engineering-metal float-animation" style={{ animationDelay: '0.5s' }} />
      
      {/* Animated Lines */}
      <div className="absolute top-1/3 left-1/2 w-32 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
      <div className="absolute bottom-1/4 right-1/4 w-24 h-px bg-gradient-to-r from-transparent via-primary-glow/30 to-transparent transform rotate-45"></div>
      
      {/* Glowing Dots */}
      <div className="absolute top-16 right-1/3 h-2 w-2 bg-primary rounded-full pulse-glow"></div>
      <div className="absolute bottom-32 left-1/3 h-3 w-3 bg-success rounded-full pulse-glow" style={{ animationDelay: '1.5s' }}></div>
      <div className="absolute top-2/3 right-16 h-1 w-1 bg-warning rounded-full pulse-glow" style={{ animationDelay: '0.8s' }}></div>
    </div>
  )
}