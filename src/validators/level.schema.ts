import { z } from 'zod';

export const createLevelSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(50),
    description: z.string().trim().max(255).optional(),
    isActive: z.boolean().optional().default(true),
  }),
});

export const updateLevelSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(50).optional(),
    description: z.string().trim().max(255).nullable().optional(),
    isActive: z.boolean().optional(),
  }),
});
