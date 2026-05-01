import type { CollectionConfig } from 'payload'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'type', 'active'],
    description: 'Static content: About, Sanskrit Tool, FAQs, Volunteers, Articles, etc.',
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
      name: 'titleHindi',
      type: 'text',
      label: 'Title (Hindi)',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'page',
      options: [
        { label: 'Page', value: 'page' },
        { label: 'Article', value: 'article' },
        { label: 'FAQ', value: 'faq' },
        { label: 'Volunteer', value: 'volunteer' },
        { label: 'Sanskrit Tool', value: 'sanskrit-tool' },
        { label: 'MPal Theme', value: 'mpal-theme' },
      ],
    },
    {
      name: 'content',
      type: 'richText',
    },
    {
      name: 'htmlContent',
      type: 'textarea',
      label: 'HTML Content (legacy)',
      admin: {
        description:
          'Raw HTML imported from the legacy PHP site. When present, this is rendered instead of the Lexical "content" field. Leave empty for new pages.',
        rows: 10,
      },
    },
    {
      name: 'contentHindi',
      type: 'richText',
      label: 'Content (Hindi)',
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'metaTitle',
      type: 'text',
    },
    {
      name: 'metaDescription',
      type: 'textarea',
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
    },
  ],
}
