import { loginSchema, registerSchema } from '@app/shared';
import { eq } from 'drizzle-orm';
import { Router } from 'express';
import { db } from '../db/index.js';
import { categories, users } from '../db/schema.js';
import { hashPassword, signToken, verifyPassword } from '../lib/auth.js';
import { HttpError } from '../lib/errors.js';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const { password, ...data } = registerSchema.parse(req.body);
  const passwordHash = await hashPassword(password);
  const userId = await db.transaction(async (tx) => {
    const [user] = await tx.insert(users).values({ ...data, passwordHash }).returning({ id: users.id });
    if (!user) throw new Error('Insert failed');
    await tx.insert(categories).values([
      { userId: user.id, name: 'Lương', type: 'income' },
      { userId: user.id, name: 'Ăn uống', type: 'expense' },
      { userId: user.id, name: 'Di chuyển', type: 'expense' },
    ]);
    return user.id;
  });
  res.status(201).json({ token: await signToken(userId) });
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new HttpError(401, 'Sai email hoặc mật khẩu');
  }
  res.json({ token: await signToken(user.id) });
});
