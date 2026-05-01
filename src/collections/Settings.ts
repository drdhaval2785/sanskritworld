import type { CollectionConfig } from 'payload'

export const Settings: CollectionConfig = {
  slug: 'settings',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'varName', 'value', 'status'],
    description: 'Site-wide configuration values',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'varName',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Variable Name',
    },
    {
      name: 'value',
      type: 'text',
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'status',
      type: 'checkbox',
      defaultValue: true,
    },
  ],
}
