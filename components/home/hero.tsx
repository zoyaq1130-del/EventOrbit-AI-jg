import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Sparkles, Users, Wallet, Clock3 } from 'lucide-react'
import { img } from '@/lib/data'

export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-10 pb-16 md:px-8 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24">
      <div className="flex flex-col items-start gap-8">
        <span className="theme-fade animate-rise inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground">
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
          AI outing planner for 5 Indian cities
        </span>
        <h1
          className="animate-rise text-5xl leading-[1.02] font-extrabold tracking-tight text-balance text-foreground sm:text-6xl lg:text-7xl"
          style={{ animationDelay: '80ms' }}
        >
          Your Next Experience Starts Here.
        </h1>
        <p
          className="animate-rise max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground md:text-xl"
          style={{ animationDelay: '160ms' }}
        >
          Discover experiences that match your mood, budget and people.
        </p>
        <div className="animate-rise flex flex-wrap items-center gap-3" style={{ animationDelay: '240ms' }}>
          <Link
            href="/explore"
            className="theme-fade group inline-flex items-center gap-3 rounded-full bg-primary py-2.5 pr-2.5 pl-8 text-lg font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:-translate-y-0.5"
          >
            Explore Now
            <span className="flex size-11 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="size-5" aria-hidden="true" />
            </span>
          </Link>
          <Link
            href="/plans"
            className="rounded-full px-6 py-4 text-base font-semibold text-foreground underline-offset-4 hover:underline"
          >
            View my plans
          </Link>
        </div>
      </div>

      <div className="animate-rise relative" style={{ animationDelay: '200ms' }}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] sm:aspect-[5/5] lg:aspect-[4/5]">
          <Image
            src={img('1478131143081-80f7f84ca84d', 1400)}
            alt="Friends gathered around a campfire in the forest at dusk"
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="theme-fade absolute bottom-5 left-5 right-5 flex flex-col gap-4 rounded-3xl border border-border/60 bg-card/90 p-5 shadow-2xl shadow-foreground/10 backdrop-blur-xl sm:right-auto sm:w-80 lg:-left-10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Your orbit</span>
            <span className="theme-fade rounded-full bg-soft px-2.5 py-1 font-mono text-xs font-semibold text-soft-foreground">94% match</span>
          </div>
          <p className="text-base leading-snug font-bold text-foreground">Stargazing Camp near Netravali</p>
          <ul className="grid grid-cols-3 gap-2 text-xs font-medium text-muted-foreground">
            <li className="flex flex-col items-start gap-1 rounded-2xl bg-muted p-2.5">
              <Users className="size-4 text-foreground" aria-hidden="true" />
              Friends
            </li>
            <li className="flex flex-col items-start gap-1 rounded-2xl bg-muted p-2.5">
              <Wallet className="size-4 text-foreground" aria-hidden="true" />
              ₹3,000
            </li>
            <li className="flex flex-col items-start gap-1 rounded-2xl bg-muted p-2.5">
              <Clock3 className="size-4 text-foreground" aria-hidden="true" />
              Full day
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
