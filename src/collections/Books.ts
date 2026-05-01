import type { CollectionConfig } from 'payload'

export const Books: CollectionConfig = {
  slug: 'books',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'author', 'category', 'active', 'recommend', 'downloadCount'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Book Name',
    },
    {
      name: 'nameHindi',
      type: 'text',
      label: 'Book Name (Hindi)',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
      required: true,
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
    },
    {
      name: 'website',
      type: 'relationship',
      relationTo: 'websites',
      admin: {
        description: 'Source website (optional)',
      },
    },
    {
      name: 'description',
      type: 'richText',
    },
    {
      name: 'descriptionHindi',
      type: 'richText',
      label: 'Description (Hindi)',
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Book cover image',
      },
    },
    {
      name: 'pdfFile',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Book PDF file',
      },
    },
    {
      name: 'downloadCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'recommend',
      type: 'checkbox',
      defaultValue: false,
      label: 'Recommended',
    },
  ],
}
