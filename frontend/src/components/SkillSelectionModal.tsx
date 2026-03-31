import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/enhanced-button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Plus, Sparkles, Loader2, X } from "lucide-react"

interface SkillSelectionModalProps {
  open: boolean
  onClose: () => void
  extractedSkills: string[]
  jobTitle: string
  experienceLevel: string
  onGenerate: (selectedSkills: string[]) => void
  isGenerating: boolean
}

// Shared Glass Styles
const dialogGlassClasses = "bg-[rgba(15,15,15,0.95)] backdrop-blur-3xl border border-[rgba(255,255,255,0.1)] shadow-[0_0_50px_rgba(0,0,0,0.7)] text-white";
const inputClasses = "bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] text-white focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-white transition-all";
const glassButtonClasses = "bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] hover:bg-[rgba(255,255,255,0.15)] text-white rounded-lg shadow-[0_0_15px_rgba(255,255,255,0.05)] transition-all font-medium tracking-wide";
const ghostButtonClasses = "bg-transparent border border-[rgba(255,255,255,0.1)] text-[#9ca3af] hover:text-white hover:bg-[rgba(255,255,255,0.05)] rounded-lg transition-all";

export function SkillSelectionModal({
  open,
  onClose,
  extractedSkills,
  jobTitle,
  experienceLevel,
  onGenerate,
  isGenerating,
}: SkillSelectionModalProps) {
  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set(extractedSkills))
  const [customSkill, setCustomSkill] = useState("")

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => {
      const next = new Set(prev)
      if (next.has(skill)) next.delete(skill)
      else next.add(skill)
      return next
    })
  }

  const addCustomSkill = () => {
    const skill = customSkill.trim()
    if (!skill) return
    if (selectedSkills.has(skill) || extractedSkills.includes(skill)) {
      setCustomSkill("")
      return
    }
    setSelectedSkills(prev => new Set([...prev, skill]))
    setCustomSkill("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addCustomSkill()
    }
  }

  const selectAll = () => setSelectedSkills(new Set(extractedSkills))
  const deselectAll = () => setSelectedSkills(new Set())

  // Merge extracted + custom skills for display
  const allSkills = [...new Set([...extractedSkills, ...selectedSkills])]
  const customAdded = allSkills.filter(s => !extractedSkills.includes(s))

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className={`${dialogGlassClasses} sm:max-w-[560px]`}>
        <DialogHeader className="border-b border-[rgba(255,255,255,0.05)] pb-4">
          <DialogTitle className="flex items-center gap-2 text-xl font-bold tracking-wide">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            Select Your Skills
          </DialogTitle>
          {jobTitle && (
            <p className="text-sm text-[#9ca3af] mt-1 tracking-wide">
              Detected role: <span className="text-white font-semibold">{jobTitle}</span>
              {experienceLevel && <span> • {experienceLevel} level</span>}
            </p>
          )}
        </DialogHeader>

        <div className="space-y-5 py-2 mt-2">
          {/* Info */}
          <p className="text-sm text-[#9ca3af] leading-relaxed">
            AI extracted <span className="text-white font-bold">{extractedSkills.length}</span> skills from the job description. Select the ones you have, and add any additional skills.
          </p>

          {/* Select/Deselect all */}
          <div className="flex items-center gap-3 border-b border-[rgba(255,255,255,0.05)] pb-3">
            <button onClick={selectAll} className="text-xs font-semibold text-[#9ca3af] hover:text-white uppercase tracking-widest transition-colors">Select All</button>
            <span className="text-[10px] text-gray-600">•</span>
            <button onClick={deselectAll} className="text-xs font-semibold text-[#9ca3af] hover:text-white uppercase tracking-widest transition-colors">Deselect All</button>
            <span className="text-xs text-cyan-400 ml-auto font-medium tracking-wide bg-[rgba(34,211,238,0.1)] px-2 py-1 rounded-md">{selectedSkills.size} selected</span>
          </div>

          {/* Extracted Skills Tags */}
          <div className="flex flex-wrap gap-2 max-h-[220px] overflow-y-auto p-4 rounded-xl border border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)] custom-scrollbar shadow-inner">
            {extractedSkills.map(skill => {
              const isSelected = selectedSkills.has(skill)
              return (
                <button
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-300 ${
                    isSelected
                      ? "bg-[rgba(255,255,255,0.1)] border-[rgba(255,255,255,0.3)] text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
                      : "bg-[rgba(255,255,255,0.02)] border-[rgba(255,255,255,0.1)] text-[#9ca3af] hover:text-white hover:bg-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.2)]"
                  }`}
                >
                  {skill}
                  {isSelected && <span className="ml-2 text-cyan-400">✓</span>}
                </button>
              )
            })}
          </div>

          {/* Custom added skills */}
          {customAdded.length > 0 && (
            <div className="pt-2">
              <p className="text-xs uppercase tracking-widest text-[#9ca3af] mb-2 font-medium">Custom skills added</p>
              <div className="flex flex-wrap gap-2">
                {customAdded.map(skill => (
                  <Badge key={skill} className="bg-[rgba(16,185,129,0.1)] text-emerald-400 border-[rgba(16,185,129,0.3)] gap-1 pr-1 py-1.5 backdrop-blur-sm">
                    {skill}
                    <button onClick={() => toggleSkill(skill)} className="ml-1 hover:text-white hover:bg-red-500/50 rounded-full p-0.5 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Add custom skill */}
          <div className="flex gap-3 pt-2">
            <Input
              placeholder="Add a custom skill..."
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`flex-1 h-11 rounded-lg ${inputClasses}`}
            />
            <Button
              size="sm"
              onClick={addCustomSkill}
              disabled={!customSkill.trim()}
              className={`${ghostButtonClasses} h-11 px-5`}
            >
              <Plus className="h-4 w-4 mr-2" /> Add
            </Button>
          </div>
        </div>

        <DialogFooter className="gap-3 sm:gap-3 mt-4 pt-4 border-t border-[rgba(255,255,255,0.05)]">
          <Button onClick={onClose} disabled={isGenerating} className={`${ghostButtonClasses} px-6`}>
            Cancel
          </Button>
          <Button
            onClick={() => onGenerate(Array.from(selectedSkills))}
            disabled={selectedSkills.size === 0 || isGenerating}
            className={`${glassButtonClasses} px-6`}
          >
            {isGenerating ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="h-4 w-4 mr-2" /> Generate Resume ({selectedSkills.size} skills)</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}