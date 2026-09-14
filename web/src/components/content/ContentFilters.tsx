'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { trackGoal } from '@/lib/analytics/events'

export function ContentFilters({ categories }: { categories: string[] }) {
  const router = useRouter()
  const params = useSearchParams()
  const active = params.get('category') || ''
  return (
    <div className="content-filters" aria-label="Фильтр материалов">
      {['', ...categories].map((category) => <button className={active === category ? 'is-active' : ''} key={category || 'all'} onClick={() => {
        trackGoal('content_filter')
        router.push(category ? `?category=${encodeURIComponent(category)}` : '?')
      }}>{category || 'Все'}</button>)}
    </div>
  )
}
