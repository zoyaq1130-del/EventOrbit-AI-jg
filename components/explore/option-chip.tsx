import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  icon?: LucideIcon
  role?: 'radio' | 'checkbox'
  className?: string
}

export function OptionChip({ selected, onClick, children, icon: Icon, role = 'radio', className }: Props) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        'theme-fade inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-300 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none active:scale-[0.97]',
        selected
          ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20'
          : 'border-border bg-card text-foreground hover:border-foreground/30',
        className,
      )}
    >
      {Icon && <Icon className="size-4" aria-hidden="true" />}
      {children}
    </button>
  )
}

export function Section({
  title,
  hint,
  children,
  id,
}: {
  title: string
  hint?: string
  children: React.ReactNode
  id: string
}) {
  return (
    <fieldset className="theme-fade flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 md:p-7" aria-labelledby={id}>
      <div className="flex flex-col gap-1">
        <legend id={id} className="text-lg font-bold text-foreground">
          {title}
        </legend>
        {hint && <p className="text-sm leading-relaxed text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </fieldset>
  )
}
