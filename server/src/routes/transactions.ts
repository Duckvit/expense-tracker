import {
  createTransactionSchema, idSchema, transactionQuerySchema, updateTransactionSchema, type TransactionDto,
} from '@app/shared';
import { and, desc, eq, gte, lt, sql } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { transactions } from '../db/schema.js';
import { HttpError } from '../lib/errors.js';
import { authed } from '../lib/route.js';

export const transactionRouter = Router();
const columns = {
  id: transactions.id, categoryId: transactions.categoryId, type: transactions.type,
  amount: transactions.amount, note: transactions.note, occurredOn: transactions.occurredOn,
};
const params = z.object({ id: idSchema });
const owned = (id: string, userId: string) => and(eq(transactions.id, id), eq(transactions.userId, userId));

transactionRouter.get('/', authed(z.object({ query: transactionQuerySchema }), async ({ query }, userId, res) => {
  const start = query.month ? `${query.month}-01` : undefined;
  const rows: TransactionDto[] = await db.select(columns).from(transactions)
    .where(and(
      eq(transactions.userId, userId),
      start ? gte(transactions.occurredOn, start) : undefined,
      start ? lt(transactions.occurredOn, sql`${start}::date + interval '1 month'`) : undefined,
    ))
    .orderBy(desc(transactions.occurredOn), desc(transactions.createdAt))
    .limit(query.limit).offset(query.offset);
  res.json(rows);
}));

transactionRouter.post('/', authed(z.object({ body: createTransactionSchema }), async ({ body }, userId, res) => {
  const [row] = await db.insert(transactions).values({ ...body, userId }).returning(columns);
  res.status(201).json(row);
}));

transactionRouter.patch('/:id', authed(z.object({ params, body: updateTransactionSchema }), async (input, userId, res) => {
  if (Object.keys(input.body).length === 0) throw new HttpError(400, 'Không có gì để cập nhật');
  const [row] = await db.update(transactions).set(input.body)
    .where(owned(input.params.id, userId)).returning(columns);
  if (!row) throw new HttpError(404, 'Không tìm thấy');
  res.json(row);
}));

transactionRouter.delete('/:id', authed(z.object({ params }), async (input, userId, res) => {
  const [row] = await db.delete(transactions).where(owned(input.params.id, userId)).returning(columns);
  if (!row) throw new HttpError(404, 'Không tìm thấy');
  res.status(204).end();
}));
