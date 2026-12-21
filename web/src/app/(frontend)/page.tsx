import { Capabilities } from '@/components/home/Capabilities'
import styles from '@/components/home/HeroWindow.module.css'
import { Hero } from '@/components/home/Hero'
import { ProductGallery } from '@/components/home/ProductGallery'
import { ResourceHighlights } from '@/components/home/ResourceHighlights'
import { UseCases } from '@/components/home/UseCases'
import { Workflow } from '@/components/home/Workflow'

export default function HomePage() {
  return (
    <main className={`page ${styles.home}`}>
      <Hero />
      <Capabilities />
      <Workflow />
      <ProductGallery />
      <UseCases />
      <ResourceHighlights />
    </main>
  )
}
