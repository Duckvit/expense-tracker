import { z } from 'zod';
import { amountSchema, dateSchema, idSchema, monthSchema, transactionTypeSchema } from './common.js';

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const registerSchema = z.object({
  email,
  password: z.string().min(8).max(128),
  name: z.string().trim().min(1).max(100),
});
export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });
export const authResponseSchema = z.object({ token: z.string() });

const categoryName = z.string().trim().min(1).max(50);
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const createCategorySchema = z.object({
  name: categoryName,
  type: transactionTypeSchema,
  color: color.optional(),
});
export const updateCategorySchema = z.object({ name: categoryName, color }).partial();
export const categorySchema = z.object({
  id: idSchema, name: z.string(), type: transactionTypeSchema, color: z.string(),
});

export const createTransactionSchema = z.object({
  categoryId: idSchema,
  type: transactionTypeSchema,
  amount: amountSchema,
  note: z.string().trim().max(500).nullable().optional(),
  occurredOn: dateSchema,
});
export const updateTransactionSchema = createTransactionSchema.partial();
export const transactionSchema = createTransactionSchema.extend({
  id: idSchema,
  note: z.string().nullable(),
});
export const transactionQuerySchema = z.object({
  month: monthSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const upsertBudgetSchema = z.object({
  categoryId: idSchema.nullable(),
  month: monthSchema,
  limitAmount: amountSchema,
});
export const budgetStatusSchema = z.object({
  id: idSchema,
  categoryId: idSchema.nullable(),
  limitAmount: amountSchema,
  spent: z.number().int().nonnegative(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type CategoryDto = z.infer<typeof categorySchema>;
export type TransactionDto = z.infer<typeof transactionSchema>;
export type BudgetStatusDto = z.infer<typeof budgetStatusSchema>;

export const aiDraftRequestSchema = z.object({
  text: z.string().trim().max(2000).optional(),
  image: z.object({
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
    data: z.base64().max(5_500_000),
  }).optional(),
}).refine((v) => v.text || v.image, 'Cần nội dung hoặc ảnh hóa đơn');

/** A suggestion only: the user reviews it before it is saved. */
export const aiDraftSchema = z.object({
  categoryId: idSchema.nullable(),
  amount: amountSchema.nullable(),
  occurredOn: dateSchema.nullable(),
  note: z.string().max(500),
});
export const aiSummaryRequestSchema = z.object({ month: monthSchema });
export const aiSummarySchema = z.object({ summary: z.string() });
export type AiDraft = z.infer<typeof aiDraftSchema>;
