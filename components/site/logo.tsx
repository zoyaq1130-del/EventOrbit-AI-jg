import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="theme-fade relative flex size-9 items-center justify-center rounded-full bg-primary" aria-hidden="true">
        <span className="absolute inset-1 rounded-full border border-primary-foreground/40" />
        <span className="absolute inset-0 animate-orbit">
          <span className="theme-fade absolute -top-0.5 left-1/2 size-2 -translate-x-1/2 rounded-full bg-accent ring-2 ring-background" />
        </span>
        <span className="size-2.5 rounded-full bg-primary-foreground" />
      </span>
      <span className="flex items-baseline gap-1.5 text-lg font-bold tracking-tight text-foreground">
        EventOrbit
        <span className="theme-fade rounded-md bg-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-soft-foreground">
          AI
        </span>
      </span>
    </span>
  )
}
