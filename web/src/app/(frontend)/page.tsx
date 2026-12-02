import Script from 'next/script'

import { Capabilities } from '@/components/home/Capabilities'
import { Hero } from '@/components/home/Hero'
import { ProductGallery } from '@/components/home/ProductGallery'
import { ResourceHighlights } from '@/components/home/ResourceHighlights'
import { UseCases } from '@/components/home/UseCases'
import { Workflow } from '@/components/home/Workflow'

export default function HomePage() {
  return (
    <main className="page">
      <Hero />
      <Capabilities />
      <Workflow />
      <UseCases />
      <ProductGallery />
      <ResourceHighlights />
      <Script src="/scripts/support-widget.js?v=orphys-20261019" strategy="afterInteractive" />
    </main>
  )
}
