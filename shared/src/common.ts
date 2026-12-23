import { z } from 'zod';

/** `as const` keeps the literal tuple, which both Zod and pgEnum need. */
export const TRANSACTION_TYPES = ['income', 'expense'] as const;
export const transactionTypeSchema = z.enum(TRANSACTION_TYPES);
export type TransactionType = z.infer<typeof transactionTypeSchema>;

/** Money is a positive integer in the smallest unit (VND: dong, USD: cent). */
export const amountSchema = z.int().positive();
