import { TRANSACTION_TYPES } from '@app/shared';
import { relations, sql } from 'drizzle-orm';
import {
  bigint, check, date, foreignKey, index, pgEnum, pgTable,
  text, timestamp, unique, uniqueIndex, uuid, varchar,
} from 'drizzle-orm/pg-core';

export const transactionType = pgEnum('transaction_type', TRANSACTION_TYPES);

const id = () => uuid().primaryKey().defaultRandom();
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date());
const userId = () =>
  uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' });

export const users = pgTable('users', {
  id: id(),
  email: varchar({ length: 254 }).notNull(),
  passwordHash: text('password_hash').notNull(),
  name: varchar({ length: 100 }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  uniqueIndex('users_email_lower_uq').on(sql`lower(${t.email})`),
]);

export const categories = pgTable('categories', {
  id: id(),
  userId: userId(),
  name: varchar({ length: 50 }).notNull(),
  type: transactionType().notNull(),
  color: varchar({ length: 7 }).notNull().default('#64748b'),
  createdAt: createdAt(),
}, (t) => [
  unique('categories_user_type_name_uq').on(t.userId, t.type, t.name),
  // Target of the composite foreign keys below
  unique('categories_id_user_type_uq').on(t.id, t.userId, t.type),
  check('categories_color_hex', sql`${t.color} ~ '^#[0-9a-fA-F]{6}$'`),
]);

export const transactions = pgTable('transactions', {
  id: id(),
  userId: userId(),
  categoryId: uuid('category_id').notNull(),
  type: transactionType().notNull(),
  amount: bigint({ mode: 'number' }).notNull(),
  note: varchar({ length: 500 }),
  occurredOn: date('occurred_on', { mode: 'string' }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  // The category must belong to the same user AND have the same type
  foreignKey({
    name: 'transactions_category_fk',
    columns: [t.categoryId, t.userId, t.type],
    foreignColumns: [categories.id, categories.userId, categories.type],
  }),
  check('transactions_amount_positive', sql`${t.amount} > 0`),
  index('transactions_user_date_idx').on(t.userId, t.occurredOn.desc()),
  index('transactions_category_idx').on(t.categoryId, t.occurredOn),
]);

export const budgets = pgTable('budgets', {
  id: id(),
  userId: userId(),
  categoryId: uuid('category_id'), // NULL = overall budget for the month
  categoryType: transactionType('category_type').notNull().default('expense'),
  month: date({ mode: 'string' }).notNull(), // always day 1
  limitAmount: bigint('limit_amount', { mode: 'number' }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  foreignKey({
    name: 'budgets_category_fk',
    columns: [t.categoryId, t.userId, t.categoryType],
    foreignColumns: [categories.id, categories.userId, categories.type],
  }),
  unique('budgets_user_month_category_uq').on(t.userId, t.month, t.categoryId).nullsNotDistinct(),
  index('budgets_category_idx').on(t.categoryId),
  check('budgets_expense_only', sql`${t.categoryType} = 'expense'`),
  check('budgets_limit_positive', sql`${t.limitAmount} > 0`),
  check('budgets_first_day', sql`extract(day from ${t.month}) = 1`),
]);

export const usersRelations = relations(users, ({ many }) => ({
  categories: many(categories),
  transactions: many(transactions),
  budgets: many(budgets),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  user: one(users, { fields: [categories.userId], references: [users.id] }),
  transactions: many(transactions),
  budgets: many(budgets),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, { fields: [transactions.userId], references: [users.id] }),
  category: one(categories, { fields: [transactions.categoryId], references: [categories.id] }),
}));

export const budgetsRelations = relations(budgets, ({ one }) => ({
  user: one(users, { fields: [budgets.userId], references: [users.id] }),
  category: one(categories, { fields: [budgets.categoryId], references: [categories.id] }),
}));

// Types inferred from the schema, never written by hand
export type User = typeof users.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;
