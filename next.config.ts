import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const TOOLS_HOST = process.env.NEXT_PUBLIC_TOOLS_URL ?? 'https://tools.sanskritworld.in'

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  // Proxy /sanskrittool/* to the legacy PHP tools running on Hostinger.
  // Keeps the URL on the Vercel domain so users never see a host change.
  async rewrites() {
    return [
      {
        source: '/sanskrittool/:path*',
        destination: `${TOOLS_HOST}/sanskrittool/:path*`,
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
