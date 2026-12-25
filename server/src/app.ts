import express from 'express';
import { requireAuth } from './lib/auth.js';
import { errorHandler } from './lib/errors.js';
import { aiRouter } from './routes/ai.js';
import { authRouter } from './routes/auth.js';
import { budgetRouter } from './routes/budgets.js';
import { categoryRouter } from './routes/categories.js';
import { transactionRouter } from './routes/transactions.js';

export const app = express();
// Receipt images need a larger body limit; authenticate before reading it
app.use('/api/ai', requireAuth, express.json({ limit: '6mb' }), aiRouter);
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', authRouter);
app.use('/api/categories', requireAuth, categoryRouter);
app.use('/api/transactions', requireAuth, transactionRouter);
app.use('/api/budgets', requireAuth, budgetRouter);
app.use(errorHandler);
