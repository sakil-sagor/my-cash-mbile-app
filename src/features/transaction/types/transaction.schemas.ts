import { z } from 'zod';

export const transactionTypeSchema = z.enum([
  'INCOME',
  'EXPENSE',
  'BORROW',
  'LENT',
]);

const amountSchema = z
  .string()
  .trim()
  .min(1, 'Amount is required')
  .regex(
    /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/,
    'Enter a valid amount with at most 2 decimals',
  )
  .refine((value) => Number(value) > 0, {
    message: 'Amount must be greater than zero',
  });

const noteSchema = z
  .string()
  .trim()
  .max(500, 'Note must be at most 500 characters')
  .optional();

export const createTransactionSchema = z
  .object({
    type: transactionTypeSchema,
    amount: amountSchema,
    categoryId: z.string().min(1, 'Category is required'),
    personName: z.string().trim().optional(),
    date: z.date({ error: 'Date is required' }),
    note: noteSchema,
  })
  .superRefine((data, ctx) => {
    if (
      (data.type === 'BORROW' || data.type === 'LENT') &&
      (!data.personName || data.personName.trim().length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Person name is required',
        path: ['personName'],
      });
    }
  });

export type CreateTransactionFormValues = z.infer<
  typeof createTransactionSchema
>;
