'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import { VIBES } from '@/lib/data'
import { vibePreset } from '@/lib/planner'
import type { Vibe } from '@/lib/types'
import { useAppStore } from '@/components/providers/app-store'

export function FeaturedCategories() {
  const router = useRouter()
  const { updatePrefs, prefs } = useAppStore()

  const choose = (v: Vibe) => {
    const preset = vibePreset(v)
    updatePrefs({ ...preset, interests: preset.interests ?? prefs.interests })
    router.push('/explore')
  }

  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 md:px-8" aria-labelledby="categories-heading">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase">Featured categories</p>
          <h2 id="categories-heading" className="max-w-xl text-3xl font-extrabold tracking-tight text-balance text-foreground md:text-5xl">
            Pick a vibe. Watch the whole app follow.
          </h2>
        </div>
        <p className="max-w-sm text-base leading-relaxed text-muted-foreground">
          Every category re-themes EventOrbit and tunes your recommendations to match.
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
        {VIBES.map((v, i) => (
          <li key={v.id} className="animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
            <button
              type="button"
              onClick={() => choose(v.id)}
              data-theme={v.id}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-3xl text-left focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-none md:aspect-[5/4]"
            >
              <Image
                src={v.image}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[oklch(0.15_0.02_260/0.85)] via-[oklch(0.15_0.02_260/0.15)] to-transparent" />
              <span className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="size-5" aria-hidden="true" />
              </span>
              <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 md:p-6">
                <span className="text-xl font-bold text-[oklch(0.99_0_0)] md:text-3xl">{v.label}</span>
                <span className="text-sm text-[oklch(0.99_0_0/0.8)]">{v.blurb}</span>
                <span className="mt-2 flex gap-1.5" aria-hidden="true">
                  <span className="size-3 rounded-full bg-primary ring-2 ring-[oklch(1_0_0/0.6)]" />
                  <span className="size-3 rounded-full bg-accent ring-2 ring-[oklch(1_0_0/0.6)]" />
                  <span className="size-3 rounded-full bg-background ring-2 ring-[oklch(1_0_0/0.6)]" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
