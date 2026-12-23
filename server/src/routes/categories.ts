import { createCategorySchema, idSchema, updateCategorySchema, type CategoryDto } from '@app/shared';
import { and, asc, eq } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import { categories } from '../db/schema.js';
import { HttpError } from '../lib/errors.js';
import { authed } from '../lib/route.js';

export const categoryRouter = Router();
const columns = { id: categories.id, name: categories.name, type: categories.type, color: categories.color };
const params = z.object({ id: idSchema });
const owned = (id: string, userId: string) => and(eq(categories.id, id), eq(categories.userId, userId));

categoryRouter.get('/', authed(z.object({}), async (_input, userId, res) => {
  const rows: CategoryDto[] = await db.select(columns).from(categories)
    .where(eq(categories.userId, userId)).orderBy(asc(categories.name));
  res.json(rows);
}));

categoryRouter.post('/', authed(z.object({ body: createCategorySchema }), async ({ body }, userId, res) => {
  const [row] = await db.insert(categories).values({ ...body, userId }).returning(columns);
  res.status(201).json(row);
}));

categoryRouter.patch('/:id', authed(z.object({ params, body: updateCategorySchema }), async (input, userId, res) => {
  if (Object.keys(input.body).length === 0) throw new HttpError(400, 'Không có gì để cập nhật');
  const [row] = await db.update(categories).set(input.body)
    .where(owned(input.params.id, userId)).returning(columns);
  if (!row) throw new HttpError(404, 'Không tìm thấy');
  res.json(row);
}));

categoryRouter.delete('/:id', authed(z.object({ params }), async (input, userId, res) => {
  const [row] = await db.delete(categories).where(owned(input.params.id, userId)).returning(columns);
  if (!row) throw new HttpError(404, 'Không tìm thấy');
  res.status(204).end();
}));
