import { monthSchema, upsertBudgetSchema, type BudgetStatusDto } from '@app/shared';
import { and, eq, sql } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { budgets, transactions } from '../db/schema.js';
import { authed } from '../lib/route.js';

export const budgetRouter = Router();

budgetRouter.get('/', authed(z.object({ query: z.object({ month: monthSchema }) }), async ({ query }, userId, res) => {
  const rows: BudgetStatusDto[] = await db.select({
    id: budgets.id,
    categoryId: budgets.categoryId,
    limitAmount: budgets.limitAmount,
    spent: sql`coalesce(sum(${transactions.amount}), 0)`.mapWith(Number),
  }).from(budgets)
    .leftJoin(transactions, and(
      eq(transactions.userId, budgets.userId),
      eq(transactions.type, 'expense'),
      // NULL category = overall budget
      sql`(${budgets.categoryId} is null or ${transactions.categoryId} = ${budgets.categoryId})`,
      sql`${transactions.occurredOn} >= ${budgets.month}`,
      sql`${transactions.occurredOn} < ${budgets.month} + interval '1 month'`,
    ))
    .where(and(eq(budgets.userId, userId), eq(budgets.month, `${query.month}-01`)))
    .groupBy(budgets.id);
  res.json(rows);
}));

budgetRouter.put('/', authed(z.object({ body: upsertBudgetSchema }), async ({ body }, userId, res) => {
  const { month, ...data } = body;
  await db.insert(budgets).values({ ...data, userId, month: `${month}-01` }).onConflictDoUpdate({
    target: [budgets.userId, budgets.month, budgets.categoryId],
    set: { limitAmount: data.limitAmount, updatedAt: new Date() },
  });
  res.status(204).end();
}));
