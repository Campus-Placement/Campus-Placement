import { useState, useEffect } from "react"
import { Bot, Eye, Zap } from "lucide-react"

interface Robot3DProps {
  className?: string
}

export const Robot3D = ({ className = "" }: Robot3DProps) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rect = document.querySelector('.robot-container')?.getBoundingClientRect()
      if (rect) {
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 30
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20
        setMousePosition({ x, y })
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div 
      className={`robot-container relative ${className}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Robot Body */}
      <div className="relative flex flex-col items-center">
        {/* Robot Head */}
        <div 
          className="robot-head relative bg-gradient-to-b from-engineering-metal to-secondary p-6 rounded-2xl border-2 border-primary/30 shadow-lg float-animation"
          style={{
            transform: `rotateY(${mousePosition.x}deg) rotateX(${mousePosition.y}deg)`,
            transition: 'transform 0.3s ease-out'
          }}
        >
          {/* Eyes */}
          <div className="flex items-center justify-center space-x-4 mb-4">
            <Eye 
              className={`h-6 w-6 text-primary transition-colors duration-300 ${
                isHovering ? 'text-primary-glow' : 'text-primary'
              }`}
            />
            <Eye 
              className={`h-6 w-6 text-primary transition-colors duration-300 ${
                isHovering ? 'text-primary-glow' : 'text-primary'
              }`}
            />
          </div>
          
          {/* Bot Icon */}
          <Bot className="h-12 w-12 text-primary mx-auto pulse-glow" />
          
          {/* Antenna */}
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
            <div className="h-8 w-1 bg-engineering-metal"></div>
            <Zap className="h-4 w-4 text-warning absolute -top-1 -left-1.5 pulse-glow" />
          </div>
          
          {/* Status Lights */}
          <div className="flex justify-center space-x-2 mt-4">
            <div className="h-2 w-2 bg-success rounded-full pulse-glow"></div>
            <div className="h-2 w-2 bg-primary rounded-full pulse-glow"></div>
            <div className="h-2 w-2 bg-warning rounded-full pulse-glow"></div>
          </div>
        </div>

        {/* Robot Body */}
        <div className="mt-4 bg-gradient-to-b from-secondary to-engineering-metal p-4 rounded-xl border-2 border-primary/20 shadow-md">
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 9 }).map((_, i) => (
              <div 
                key={i} 
                className="h-3 w-3 bg-primary/20 rounded-sm hover:bg-primary/40 transition-colors duration-200"
              ></div>
            ))}
          </div>
        </div>

        {/* Robot Arms */}
        <div className="absolute top-1/2 -left-8 w-6 h-20 bg-engineering-metal rounded-lg border border-primary/20 transform rotate-12"></div>
        <div className="absolute top-1/2 -right-8 w-6 h-20 bg-engineering-metal rounded-lg border border-primary/20 transform -rotate-12"></div>
      </div>

      {/* Hover Message */}
      {isHovering && (
        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 bg-card border border-primary/30 rounded-lg p-2 slide-in">
          <p className="text-sm text-foreground font-mono">Hello, Engineer! 🤖</p>
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full">
            <div className="border-8 border-transparent border-b-card"></div>
          </div>
        </div>
      )}
    </div>
  )
}