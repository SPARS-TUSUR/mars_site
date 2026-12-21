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
        const next = new URLSearchParams(params.toString())
        if (category) next.set('category', category)
        else next.delete('category')
        router.push(`?${next.toString()}`)
      }}>{category || 'Все'}</button>)}
    </div>
  )
}
