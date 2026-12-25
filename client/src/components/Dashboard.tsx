import { monthSchema, type AiDraft } from '@app/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { mutate, setToken } from '../api';
import { useBudgets, useCategories, useTransactions, vnd } from '../queries';
import { AiPanel } from './AiPanel';
import { BudgetPanel, CategoryForm, SpendingChart } from './Panels';
import { TransactionForm } from './TransactionForm';

export function Dashboard() {
  const client = useQueryClient();
  const [month, setMonth] = useState(() => new Date().toLocaleDateString('sv-SE').slice(0, 7));
  const [draft, setDraft] = useState<{ id: number; value: AiDraft } | null>(null);
  const categories = useCategories();
  const transactions = useTransactions(month);
  const budgets = useBudgets(month);
  const remove = useMutation({
    mutationFn: (id: string) => mutate(`/transactions/${id}`, 'DELETE'),
    onSuccess: () => client.invalidateQueries(),
  });

  const error = categories.error ?? transactions.error ?? budgets.error ?? remove.error;
  const cats = categories.data ?? [];
  const items = transactions.data ?? [];
  const total = (type: 'income' | 'expense') =>
    items.filter((t) => t.type === type).reduce((sum, t) => sum + t.amount, 0);

  return (
    <main className="mx-auto grid max-w-5xl gap-4 p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Sổ thu chi</h1>
        <div className="flex gap-3">
          <input aria-label="Tháng" type="month" value={month}
            onChange={(e) => { if (monthSchema.safeParse(e.target.value).success) setMonth(e.target.value); }} />
          <button className="underline" onClick={() => { setToken(null); }}>Đăng xuất</button>
        </div>
      </header>

      {error && <p role="alert" className="text-loss">{error.message}</p>}

      <p className="flex flex-wrap items-baseline gap-x-8 border-b-4 border-double border-ink pb-3">
        <span className="text-3xl font-bold">Còn lại {vnd.format(total('income') - total('expense'))}</span>
        <span className="text-gain">Thu {vnd.format(total('income'))}</span>
        <span className="text-loss">Chi {vnd.format(total('expense'))}</span>
      </p>

      <AiPanel key={month} month={month} onDraft={(value) => { setDraft({ id: Date.now(), value }); }} />
      {draft && <p role="status">AI đã điền form bên dưới. Kiểm tra lại rồi bấm Ghi sổ.</p>}
      <TransactionForm key={draft?.id ?? 0} categories={cats} draft={draft?.value ?? null} />

      <section className="sheet">
        <h2 className="font-bold">Giao dịch</h2>
        {transactions.isPending && <p>Đang tải giao dịch</p>}
        {transactions.isSuccess && items.length === 0 && <p>Tháng này chưa có giao dịch. Ghi khoản đầu tiên ở trên.</p>}
        <ul>
          {items.map((t) => (
            <li key={t.id} className="flex items-center gap-3 border-b border-rule py-2">
              <span className="tabular-nums">{t.occurredOn.slice(8)}/{t.occurredOn.slice(5, 7)}</span>
              <span className="min-w-0 flex-1 wrap-break-word">
                {cats.find((c) => c.id === t.categoryId)?.name}{t.note ? `: ${t.note}` : ''}
              </span>
              <span className={`tabular-nums ${t.type === 'income' ? 'text-gain' : 'text-loss'}`}>
                {t.type === 'income' ? '+' : '−'}{vnd.format(t.amount)}
              </span>
              <button className="underline" disabled={remove.isPending}
                onClick={() => { remove.mutate(t.id); }}>Xóa</button>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <SpendingChart categories={cats} items={items} />
        <BudgetPanel month={month} budgets={budgets.data ?? []} categories={cats} />
      </div>
      <CategoryForm />
    </main>
  );
}
