import { Hero } from '@/components/home/hero'
import { FeaturedCategories } from '@/components/home/featured-categories'
import { TrendingExperiences } from '@/components/home/trending-experiences'

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedCategories />
      <TrendingExperiences />
    </>
  )
}
