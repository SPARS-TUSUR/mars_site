import { Tasks, Implementation } from '@/components/home/Tasks'
import styles from '@/components/home/HeroWindow.module.css'
import { Hero, Benchmark } from '@/components/home/Hero'
import { ProductGallery } from '@/components/home/ProductGallery'
import { ResourceHighlights } from '@/components/home/ResourceHighlights'
import { UseCases } from '@/components/home/UseCases'
import { Workflow } from '@/components/home/Workflow'

export default function HomePage() {
  return (
    <main className={`page ${styles.home}`}>
      <Hero />
      <Tasks />
      <Workflow />
      <ProductGallery />
      <Benchmark />
      <UseCases />
      <Implementation />
      <ResourceHighlights />
    </main>
  )
}
