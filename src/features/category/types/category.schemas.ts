import { z } from 'zod';

export const categoryTypeSchema = z.enum(['INCOME', 'EXPENSE', 'BORROW', 'LENT']);

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required')
    .max(80, 'Category name must be at most 80 characters'),
  type: categoryTypeSchema,
  icon: z.string().min(1).max(64).optional(),
});

export const editCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required')
    .max(80, 'Category name must be at most 80 characters'),
  icon: z.string().min(1).max(64).optional(),
});

export type CreateCategoryFormValues = z.infer<typeof createCategorySchema>;
export type EditCategoryFormValues = z.infer<typeof editCategorySchema>;
