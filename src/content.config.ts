import { defineCollection, reference } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { colours, strokePattern } from './lib/wall.js'

const text = z.string().default('')

const works = defineCollection({
  loader: glob({ base: './src/content/works', pattern: '*.yaml' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      language: z.enum(['fr', 'en']),
      kind: z.enum(['painting', 'drawing', 'digital']),
      image: image(),
      alt: z.string().min(1),
      medium: text,
      text,
    }),
})

const photos = defineCollection({
  loader: glob({ base: './src/content/photos', pattern: '*.yaml' }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(1),
      image: image(),
      alt: z.string().min(1),
      unpainted: z.boolean().default(false),
    }),
})

const trajet = defineCollection({
  loader: glob({ base: './src/content', pattern: 'trajet.yaml' }),
  schema: ({ image }) =>
    z.object({
      stops: z
        .array(
          z.object({
            work: reference('works'),
            photo: image(),
            station: z.string().min(1),
            place: z.string().min(1),
            caption: text,
            captionEn: text,
            translation: text,
            note: text,
            quote: text,
            quoteFr: text,
            colour: z.enum(Object.keys(colours) as [keyof typeof colours, ...(keyof typeof colours)[]]),
            stroke: z.string().regex(strokePattern),
          }),
        )
        .min(2)
        .max(9),
    }),
})

export const collections = { works, photos, trajet }
