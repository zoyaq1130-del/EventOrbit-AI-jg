import { CircleCheck, CircleAlert, CircleX, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SUITABILITY_LABEL, type Suitability } from '@/lib/planner'

const STYLES: Record<Suitability, string> = {
  great: 'bg-success/12 text-success',
  within: 'bg-success/12 text-success',
  stretch: 'bg-warning/15 text-[oklch(0.5_0.12_65)]',
  over: 'bg-destructive/10 text-destructive',
}

const ICONS: Record<Suitability, typeof CircleCheck> = {
  great: Sparkles,
  within: CircleCheck,
  stretch: CircleAlert,
  over: CircleX,
}

export function SuitabilityBadge({ value, className }: { value: Suitability; className?: string }) {
  const Icon = ICONS[value]
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', STYLES[value], className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {SUITABILITY_LABEL[value]}
    </span>
  )
}

export function MatchBadge({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn(
        'theme-fade inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur',
        className,
      )}
    >
      <span className="relative flex size-2">
        <span className="theme-fade absolute inset-0 animate-ping rounded-full bg-primary/50" />
        <span className="theme-fade relative size-2 rounded-full bg-primary" />
      </span>
      <span className="font-mono">{value}%</span> match
    </span>
  )
}
