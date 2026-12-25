import { budgetStatusSchema, categorySchema, transactionSchema, type TransactionDto } from '@app/shared';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { get } from './api';

export const useCategories = () =>
  useQuery({ queryKey: ['categories'], queryFn: () => get('/categories', z.array(categorySchema)) });

/** Loads every page, so monthly totals are never cut off. */
async function fetchMonth(month: string): Promise<TransactionDto[]> {
  const all: TransactionDto[] = [];
  for (;;) {
    const page = await get(
      `/transactions?month=${month}&limit=100&offset=${String(all.length)}`,
      z.array(transactionSchema),
    );
    all.push(...page);
    if (page.length < 100) return all;
  }
}
export const useTransactions = (month: string) =>
  useQuery({ queryKey: ['transactions', month], queryFn: () => fetchMonth(month) });

export const useBudgets = (month: string) =>
  useQuery({
    queryKey: ['budgets', month],
    queryFn: () => get(`/budgets?month=${month}`, z.array(budgetStatusSchema)),
  });

export const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
