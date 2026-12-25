import {
  createCategorySchema, transactionTypeSchema, upsertBudgetSchema,
  type BudgetStatusDto, type CategoryDto, type TransactionDto, type TransactionType,
} from '@app/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { mutate } from '../api';
import { vnd } from '../queries';

export function SpendingChart({ categories, items }: { categories: CategoryDto[]; items: TransactionDto[] }) {
  const data = categories
    .filter((c) => c.type === 'expense')
    .map((c) => ({
      name: c.name,
      fill: c.color,
      value: items.filter((t) => t.categoryId === c.id).reduce((sum, t) => sum + t.amount, 0),
    }))
    .filter((d) => d.value > 0);

  return (
    <section className="sheet">
      <h2 className="font-bold">Chi theo danh mục</h2>
      {data.length === 0 ? <p>Ghi một khoản chi để xem biểu đồ.</p> : (
        <>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} />
              <Tooltip formatter={(value) => vnd.format(Number(value))} />
            </PieChart>
          </ResponsiveContainer>
          <ul>{data.map((d) => (
            <li key={d.name} className="flex justify-between">
              <span><span className="mr-2 inline-block size-3" style={{ background: d.fill }} />{d.name}</span>
              <span>{vnd.format(d.value)}</span>
            </li>
          ))}</ul>
        </>
      )}
    </section>
  );
}

export function BudgetPanel({ month, budgets, categories }: {
  month: string; budgets: BudgetStatusDto[]; categories: CategoryDto[];
}) {
  const client = useQueryClient();
  const [categoryId, setCategoryId] = useState('');
  const [limit, setLimit] = useState('');
  const save = useMutation({
    mutationFn: async () => {
      const body = upsertBudgetSchema.parse({ month, categoryId: categoryId || null, limitAmount: Number(limit) });
      await mutate('/budgets', 'PUT', body);
    },
    onSuccess: async () => {
      setLimit('');
      await client.invalidateQueries({ queryKey: ['budgets'] });
    },
  });
  const nameOf = (id: string | null) =>
    id === null ? 'Tổng tháng' : (categories.find((c) => c.id === id)?.name ?? '');

  return (
    <section className="sheet grid content-start gap-3">
      <h2 className="font-bold">Ngân sách</h2>
      {budgets.map((b) => (
        <div key={b.id}>
          <div className="flex flex-wrap justify-between">
            <span>{nameOf(b.categoryId)}</span>
            <span className={b.spent > b.limitAmount ? 'text-loss font-bold' : ''}>
              {vnd.format(b.spent)} / {vnd.format(b.limitAmount)}
              {b.spent > b.limitAmount && ' (vượt)'}
            </span>
          </div>
          <progress aria-label={nameOf(b.categoryId)} className="h-2 w-full accent-ink"
            max={b.limitAmount} value={Math.min(b.spent, b.limitAmount)} />
        </div>
      ))}
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <select aria-label="Ngân sách cho" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); }}>
          <option value="">Tổng tháng</option>
          {categories.filter((c) => c.type === 'expense').map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input aria-label="Hạn mức" type="number" min="1" step="1" required placeholder="Hạn mức"
          value={limit} onChange={(e) => { setLimit(e.target.value); }} />
        <button className="btn" disabled={save.isPending}>Đặt hạn mức</button>
      </form>
      {save.error && <p role="alert" className="text-loss">Không lưu được hạn mức.</p>}
    </section>
  );
}

export function CategoryForm() {
  const client = useQueryClient();
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [color, setColor] = useState('#2f6f9f');
  const add = useMutation({
    mutationFn: async () => {
      await mutate('/categories', 'POST', createCategorySchema.parse({ name, type, color }));
    },
    onSuccess: async () => {
      setName('');
      await client.invalidateQueries({ queryKey: ['categories'] });
    },
  });
  return (
    <form className="sheet flex flex-wrap items-center gap-2"
      onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
      <h2 className="w-full font-bold">Thêm danh mục</h2>
      <input aria-label="Tên danh mục" required maxLength={50} placeholder="Tên danh mục"
        value={name} onChange={(e) => { setName(e.target.value); }} />
      <select aria-label="Loại" value={type}
        onChange={(e) => { setType(transactionTypeSchema.parse(e.target.value)); }}>
        <option value="expense">Chi</option>
        <option value="income">Thu</option>
      </select>
      <input aria-label="Màu" type="color" value={color} onChange={(e) => { setColor(e.target.value); }} />
      <button className="btn" disabled={add.isPending}>Thêm danh mục</button>
      {add.error && <p role="alert" className="text-loss">{add.error.message}</p>}
    </form>
  );
}
