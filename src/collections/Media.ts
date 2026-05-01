import path from 'path'
import { fileURLToPath } from 'url'
import type { CollectionConfig } from 'payload'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    // Write uploads into Next.js's public/ so they're served as static CDN
    // assets (no Vercel function bundle size cap; works across deploys).
    staticDir: path.resolve(dirname, '../../public/media'),
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        // Persist the static URL on insert/update so the DB value matches
        // what we serve.
        if (data?.filename) {
          data.url = `/media/${data.filename}`
        }
        return data
      },
    ],
    afterRead: [
      ({ doc }) => {
        // CRITICAL: Payload regenerates the `url` field at read time from
        // `serverURL + /api/<slug>/file/<filename>` regardless of what's
        // stored. Override here so every consumer (page renders, admin
        // previews, API responses) gets `/media/<filename>` and the browser
        // fetches the file as a static asset from public/media.
        if (doc?.filename) {
          doc.url = `/media/${doc.filename}`
        }
        return doc
      },
    ],
  },
}
