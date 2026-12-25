import { createTransactionSchema, type AiDraft, type CategoryDto } from '@app/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { mutate } from '../api';

const today = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD, local time

export function TransactionForm({ categories, draft }: { categories: CategoryDto[]; draft: AiDraft | null }) {
  const client = useQueryClient();
  const [categoryId, setCategoryId] = useState(draft?.categoryId ?? '');
  const [amount, setAmount] = useState(draft?.amount ? String(draft.amount) : '');
  const [note, setNote] = useState(draft?.note ?? '');
  const [date, setDate] = useState(draft?.occurredOn ?? today);

  const add = useMutation({
    mutationFn: async () => {
      const category = categories.find((c) => c.id === categoryId);
      const parsed = createTransactionSchema.safeParse({
        categoryId, type: category?.type, amount: Number(amount), note: note || null, occurredOn: date,
      });
      if (!parsed.success) throw new Error('Chọn danh mục, nhập số tiền nguyên lớn hơn 0 và ngày.');
      await mutate('/transactions', 'POST', parsed.data);
    },
    onSuccess: async () => {
      setAmount(''); setNote('');
      await Promise.all([
        client.invalidateQueries({ queryKey: ['transactions'] }),
        client.invalidateQueries({ queryKey: ['budgets'] }),
      ]);
    },
  });

  return (
    <form className="sheet grid gap-2 sm:grid-cols-[1fr_1fr_1fr_2fr_auto]"
      onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
      <select aria-label="Danh mục" required value={categoryId}
        onChange={(e) => { setCategoryId(e.target.value); }}>
        <option value="">Chọn danh mục</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name} ({c.type === 'income' ? 'thu' : 'chi'})</option>
        ))}
      </select>
      <input aria-label="Số tiền" type="number" min="1" step="1" required placeholder="Số tiền"
        value={amount} onChange={(e) => { setAmount(e.target.value); }} />
      <input aria-label="Ngày" type="date" required value={date}
        onChange={(e) => { setDate(e.target.value); }} />
      <input aria-label="Ghi chú" maxLength={500} placeholder="Ghi chú" value={note}
        onChange={(e) => { setNote(e.target.value); }} />
      <button className="btn" disabled={add.isPending}>Ghi sổ</button>
      {add.error && <p role="alert" className="col-span-full text-loss">{add.error.message}</p>}
    </form>
  );
}
