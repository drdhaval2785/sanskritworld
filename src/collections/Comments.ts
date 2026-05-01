import type { CollectionConfig } from 'payload'

export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'commentType', 'approved', 'createdAt'],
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
      name: 'email',
      type: 'email',
    },
    {
      name: 'comment',
      type: 'textarea',
      required: true,
    },
    {
      name: 'commentType',
      type: 'select',
      required: true,
      options: [
        { label: 'Book', value: 'book' },
        { label: 'Page', value: 'page' },
      ],
    },
    {
      name: 'book',
      type: 'relationship',
      relationTo: 'books',
      admin: {
        condition: (data) => data?.commentType === 'book',
      },
    },
    {
      name: 'page',
      type: 'relationship',
      relationTo: 'pages',
      admin: {
        condition: (data) => data?.commentType === 'page',
      },
    },
    {
      name: 'ipAddress',
      type: 'text',
    },
    {
      name: 'approved',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
