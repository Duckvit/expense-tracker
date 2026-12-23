import { z } from 'zod';

/** `as const` keeps the literal tuple, which both Zod and pgEnum need. */
export const TRANSACTION_TYPES = ['income', 'expense'] as const;
export const transactionTypeSchema = z.enum(TRANSACTION_TYPES);
export type TransactionType = z.infer<typeof transactionTypeSchema>;

/** Money is a positive integer in the smallest unit (VND: dong, USD: cent). */
export const amountSchema = z.int().positive();

export const idSchema = z.uuid();
export const dateSchema = z.iso.date();
export const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Định dạng YYYY-MM');
