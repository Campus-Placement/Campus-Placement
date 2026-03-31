import { Settings } from "lucide-react"

interface LoadingGearProps {
  size?: "sm" | "md" | "lg"
  className?: string
}

export const LoadingGear = ({ size = "md", className = "" }: LoadingGearProps) => {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-12 w-12", 
    lg: "h-24 w-24"
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Settings 
        className={`${sizeClasses[size]} text-primary rotate-gear`}
      />
      <div className="ml-4 text-foreground font-mono">
        <span className="typing-animation">Loading Engineering Portal</span>
      </div>
    </div>
  )
}