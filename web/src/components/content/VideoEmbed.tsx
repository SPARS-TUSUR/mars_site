'use client'

import { trackGoal } from '@/lib/analytics/events'

function safeVideoUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.toString()
  } catch {}
  return null
}

export function VideoEmbed({ url, title }: { url: string; title: string }) {
  const safeUrl = safeVideoUrl(url)
  if (!safeUrl) return null
  return <div className="video-embed"><iframe src={safeUrl} title={title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen onLoad={() => trackGoal('video_start')} /></div>
}
