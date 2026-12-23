import type { RequestHandler, Response } from 'express';
import type { z } from 'zod';
import { getUserId } from './auth.js';

/** Validates the request, then hands the handler input typed from the schema. */
export function authed<S extends z.ZodType>(
  schema: S,
  handler: (input: z.output<S>, userId: string, res: Response) => Promise<void>,
): RequestHandler {
  return async (req, res) => {
    const body: unknown = req.body;
    const input = schema.parse({ body, params: req.params, query: req.query });
    await handler(input, getUserId(res), res);
  };
}
