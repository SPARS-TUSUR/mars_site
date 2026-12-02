import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      ['/publications.html', '/materials'], ['/projects.html', '/projects'], ['/news.html', '/news'],
      ['/instructions.html', '/help'], ['/examples.html', '/examples'], ['/vozmoznosti.html', '/capabilities'],
      ['/contacts.html', '/contacts'], ['/forum.html', '/materials'],
      ['/materials/rukovodstvo-mars', '/help/mars-user-guide.html'],
    ].map(([source, destination]) => ({ source, destination, permanent: true }))
  },
}

export default withPayload(nextConfig)
