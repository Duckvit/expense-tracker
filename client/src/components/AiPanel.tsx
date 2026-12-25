import { aiDraftRequestSchema, aiDraftSchema, aiSummarySchema, type AiDraft } from '@app/shared';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { post } from '../api';

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === 'string' ? reader.result : '';
      resolve(url.slice(url.indexOf(',') + 1));
    };
    reader.onerror = () => { reject(new Error('Không đọc được file')); };
    reader.readAsDataURL(file);
  });

export function AiPanel({ month, onDraft }: { month: string; onDraft: (draft: AiDraft) => void }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const draft = useMutation({
    mutationFn: async () => {
      const parsed = aiDraftRequestSchema.safeParse({
        text: text || undefined,
        image: file ? { mimeType: file.type, data: await toBase64(file) } : undefined,
      });
      if (!parsed.success) throw new Error('Nhập mô tả hoặc chọn ảnh JPG, PNG, WebP dưới 4 MB.');
      return post('/ai/draft', parsed.data, aiDraftSchema);
    },
    onSuccess: onDraft,
  });
  const summary = useMutation({ mutationFn: () => post('/ai/summary', { month }, aiSummarySchema) });
  const error = draft.error ?? summary.error;

  return (
    <section className="sheet grid gap-2">
      <h2 className="font-bold">Trợ lý AI</h2>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); draft.mutate(); }}>
        <input aria-label="Mô tả khoản chi" className="min-w-0 flex-1" placeholder="Ví dụ: phở 45k hôm qua"
          value={text} onChange={(e) => { setText(e.target.value); }} />
        <input aria-label="Ảnh hóa đơn" type="file" accept="image/jpeg,image/png,image/webp"
          onChange={(e) => { setFile(e.target.files?.[0] ?? null); }} />
        <button className="btn" disabled={draft.isPending}>{draft.isPending ? 'Đang đọc' : 'Điền giúp tôi'}</button>
      </form>
      <button className="justify-self-start underline" disabled={summary.isPending}
        onClick={() => { summary.mutate(); }}>
        {summary.isPending ? 'Đang tóm tắt' : 'Tóm tắt tháng này'}
      </button>
      {summary.data && <p className="whitespace-pre-wrap">{summary.data.summary}</p>}
      {error && <p role="alert" className="text-loss">{error.message}</p>}
    </section>
  );
}
