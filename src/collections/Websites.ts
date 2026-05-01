import type { CollectionConfig } from 'payload'

export const Websites: CollectionConfig = {
  slug: 'websites',
  admin: {
    useAsTitle: 'name',
    description: 'Source websites where books are sourced from',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'url',
      type: 'text',
    },
    {
      name: 'description',
      type: 'textarea',
    },
  ],
}
