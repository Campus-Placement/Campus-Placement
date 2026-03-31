import type { ReactNode } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FileText, Code, Minus, Palette } from "lucide-react"

export interface TemplateOption {
  id: string
  category: 'standard' | 'latex'
  name: string
  description: string
  icon: ReactNode
  colors: { header: string; accent: string; bg: string; border: string }
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: 'professional',
    category: 'standard',
    name: 'Your Format',
    description: 'Clean professional layout — only content is updated, format stays familiar',
    icon: <FileText className="h-5 w-5" />,
    colors: { header: 'from-blue-900 to-blue-800', accent: 'border-blue-500/40', bg: 'bg-blue-500/5', border: 'hover:border-blue-500/60' },
  },
  {
    id: 'modern',
    category: 'standard',
    name: 'Modern',
    description: 'Bold header bar with accent colors and modern typography',
    icon: <Palette className="h-5 w-5" />,
    colors: { header: 'from-violet-900 to-purple-800', accent: 'border-violet-500/40', bg: 'bg-violet-500/5', border: 'hover:border-violet-500/60' },
  },
  {
    id: 'software_engineer',
    category: 'latex',
    name: 'Technical',
    description: 'LaTeX-style academic layout optimized for engineering roles',
    icon: <Code className="h-5 w-5" />,
    colors: { header: 'from-cyan-900 to-teal-800', accent: 'border-cyan-500/40', bg: 'bg-cyan-500/5', border: 'hover:border-cyan-500/60' },
  },
  {
    id: 'minimal',
    category: 'standard',
    name: 'Minimal',
    description: 'Simple, elegant design with clean lines and subtle styling',
    icon: <Minus className="h-5 w-5" />,
    colors: { header: 'from-gray-800 to-gray-700', accent: 'border-gray-500/40', bg: 'bg-gray-500/5', border: 'hover:border-gray-500/60' },
  },
]

// Mini preview lines for each template style
function TemplatePreview({ template }: { template: TemplateOption }) {
  if (template.id === 'professional') {
    return (
      <div className="w-full h-full p-2 flex flex-col gap-1">
        <div className="text-center">
          <div className="h-2.5 w-16 bg-blue-400/60 rounded-sm mx-auto" />
          <div className="h-1.5 w-24 bg-gray-500/30 rounded-sm mx-auto mt-1" />
        </div>
        <div className="h-px w-full bg-blue-400/40 mt-0.5" />
        <div className="h-1.5 w-10 bg-blue-400/50 rounded-sm mt-0.5" />
        <div className="h-1 w-full bg-gray-500/20 rounded-sm" />
        <div className="h-1 w-4/5 bg-gray-500/20 rounded-sm" />
        <div className="h-1.5 w-8 bg-blue-400/50 rounded-sm mt-0.5" />
        <div className="h-1 w-full bg-gray-500/20 rounded-sm" />
        <div className="h-1 w-3/5 bg-gray-500/20 rounded-sm" />
      </div>
    )
  }

  if (template.id === 'modern') {
    return (
      <div className="w-full h-full flex flex-col">
        <div className="bg-violet-600/40 p-2 rounded-t">
          <div className="h-2.5 w-14 bg-white/60 rounded-sm mx-auto" />
          <div className="h-1 w-20 bg-white/30 rounded-sm mx-auto mt-1" />
        </div>
        <div className="p-2 flex flex-col gap-1">
          <div className="h-1.5 w-12 bg-violet-400/50 rounded-sm" />
          <div className="h-1 w-full bg-gray-500/20 rounded-sm" />
          <div className="h-1 w-4/5 bg-gray-500/20 rounded-sm" />
          <div className="h-1.5 w-8 bg-violet-400/50 rounded-sm mt-0.5" />
          <div className="h-1 w-full bg-gray-500/20 rounded-sm" />
        </div>
      </div>
    )
  }

  if (template.id === 'software_engineer') {
    return (
      <div className="w-full h-full p-2 flex flex-col gap-1">
        <div className="text-center">
          <div className="h-2.5 w-16 bg-cyan-400/60 rounded-sm mx-auto" />
          <div className="h-1 w-22 bg-gray-500/30 rounded-sm mx-auto mt-0.5" />
        </div>
        <div className="h-px w-full bg-gray-500/40" />
        <div className="h-1.5 w-14 bg-gray-400/50 rounded-sm tracking-wider" />
        <div className="h-px w-full bg-gray-500/20" />
        <div className="h-1 w-full bg-gray-500/20 rounded-sm" />
        <div className="h-1.5 w-12 bg-gray-400/50 rounded-sm mt-0.5" />
        <div className="h-px w-full bg-gray-500/20" />
        <div className="h-1 w-full bg-gray-500/20 rounded-sm" />
        <div className="h-1 w-3/4 bg-gray-500/20 rounded-sm" />
      </div>
    )
  }

  // minimal
  return (
    <div className="w-full h-full p-2 flex flex-col gap-1">
      <div className="h-2.5 w-14 bg-gray-400/50 rounded-sm" />
      <div className="h-1 w-20 bg-gray-500/25 rounded-sm" />
      <div className="h-px w-full bg-gray-500/15 mt-0.5" />
      <div className="h-1.5 w-8 bg-gray-400/40 rounded-sm mt-0.5" />
      <div className="h-1 w-full bg-gray-500/15 rounded-sm" />
      <div className="h-1 w-4/5 bg-gray-500/15 rounded-sm" />
      <div className="h-1.5 w-10 bg-gray-400/40 rounded-sm mt-0.5" />
      <div className="h-1 w-full bg-gray-500/15 rounded-sm" />
    </div>
  )
}

interface TemplateSelectionModalProps {
  open: boolean
  onClose: () => void
  onSelect: (template: TemplateOption) => void
  skillCount: number
}

export function TemplateSelectionModal({ open, onClose, onSelect, skillCount }: TemplateSelectionModalProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[620px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Choose a Resume Template
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {skillCount} skills selected. Pick a template style for your generated resume.
          </p>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-3">
          {TEMPLATE_OPTIONS.map((template) => (
            <button
              key={template.id}
              onClick={() => onSelect(template)}
              className={`group relative rounded-xl border ${template.colors.accent} ${template.colors.border} ${template.colors.bg} p-4 text-left transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:scale-[1.02] active:scale-[0.98]`}
            >
              {/* Mini Preview */}
              <div className="w-full h-24 rounded-lg bg-background/80 border border-border/50 mb-3 overflow-hidden">
                <TemplatePreview template={template} />
              </div>

              {/* Template Info */}
              <div className="flex items-start gap-2.5">
                <div className={`p-1.5 rounded-md bg-gradient-to-br ${template.colors.header} text-white flex-shrink-0`}>
                  {template.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                    {template.name}
                  </h3>
                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                    {template.description}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        <p className="text-[11px] text-center text-muted-foreground">
          Template affects the downloaded PDF. You can download in both PDF & DOCX formats.
        </p>
      </DialogContent>
    </Dialog>
  )
}
