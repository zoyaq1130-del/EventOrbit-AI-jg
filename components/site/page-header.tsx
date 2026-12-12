export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description?: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col justify-between gap-6 pt-10 pb-8 md:flex-row md:items-end md:pt-14 md:pb-10">
      <div className="animate-rise flex flex-col gap-3">
        <p className="text-sm font-semibold tracking-wider text-primary uppercase">{eyebrow}</p>
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-balance text-foreground md:text-6xl">{title}</h1>
        {description && <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">{description}</p>}
      </div>
      {children}
    </div>
  )
}
