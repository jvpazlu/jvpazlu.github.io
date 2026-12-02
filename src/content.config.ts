import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const conteudo = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content' }),
  schema: ({ image }) =>
    z.discriminatedUnion('type', [
      z.object({
        type: z.literal('post'),
        title: z.string(),
        date: z.coerce.date(),
        tags: z.array(z.string()).default([]),
        book: z.string().optional(),
        cover: image().optional(),
      }),
      z
        .object({
          type: z.literal('project'),
          name: z.string(),
          year: z.coerce.number(),
          description: z.string().optional(),
          stack: z.array(z.string()).default([]),
          repo: z.url().optional(),
        })
        .loose(),
    ]),
});

export const collections = { conteudo };
