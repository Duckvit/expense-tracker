import type { RequestHandler, Response } from 'express';
import { jwtVerify, SignJWT } from 'jose';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { env } from '../env.js';
import { HttpError } from './errors.js';

const secret = new TextEncoder().encode(env.JWT_SECRET);
const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, (err, key) => { if (err) reject(err); else resolve(key); });
  });

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${(await derive(password, salt)).toString('hex')}`;
}
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  return timingSafeEqual(await derive(password, salt), Buffer.from(hash, 'hex'));
}
export const signToken = (userId: string) =>
  new SignJWT().setProtectedHeader({ alg: 'HS256' }).setSubject(userId).setExpirationTime('7d').sign(secret);

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new HttpError(401, 'Chưa đăng nhập');
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    res.locals['userId'] = z.uuid().parse(payload.sub);
  } catch {
    throw new HttpError(401, 'Token không hợp lệ hoặc đã hết hạn');
  }
  next();
};
export const getUserId = (res: Response): string => z.uuid().parse(res.locals['userId']);
