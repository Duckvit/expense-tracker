import type { ErrorRequestHandler } from 'express';
import { z, ZodError } from 'zod';

export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
const pgError = z.object({ cause: z.object({ code: z.string() }) });
const bodyError = z.object({ status: z.number().min(400).max(499) });

export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, next) => {
  if (res.headersSent) { next(err); return; }
  if (err instanceof ZodError) { res.status(400).json({ error: 'Dữ liệu không hợp lệ', issues: err.issues }); return; }
  if (err instanceof HttpError) { res.status(err.status).json({ error: err.message }); return; }
  const pg = pgError.safeParse(err);
  // 23505: unique violation, 23503: foreign key violation
  if (pg.success && ['23505', '23503'].includes(pg.data.cause.code)) {
    res.status(409).json({ error: 'Dữ liệu bị trùng hoặc liên kết không hợp lệ' }); return;
  }
  const body = bodyError.safeParse(err);
  if (body.success) { res.status(body.data.status).json({ error: 'Request không hợp lệ' }); return; }
  console.error(err);
  res.status(500).json({ error: 'Lỗi máy chủ' });
};
