'use client'
import { useEffect } from 'react'

export function ContentMath() {
  useEffect(() => {
    let active = true
    const render = () => {
      if (!active) return
      const script = document.createElement('script')
      script.src = '/scripts/content-math.js?v=20260929-3'
      script.onload = () => script.remove()
      document.head.appendChild(script)
    }
    if (document.querySelector('script[data-content-katex]')) {
      if ('katex' in window) render()
      else document.querySelector('script[data-content-katex]')?.addEventListener('load', render, { once: true })
    } else {
      const script = document.createElement('script')
      script.dataset.contentKatex = 'true'
      script.src = '/help/vendor/katex-0.16.11/katex.min.js'
      script.onload = render
      document.head.appendChild(script)
    }
    return () => { active = false }
  }, [])
  return <link rel="stylesheet" href="/help/vendor/katex-0.16.11/katex.min.css" />
}
