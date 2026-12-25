import { authResponseSchema, loginSchema, registerSchema } from '@app/shared';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { post, setToken } from '../api';

export function AuthForm() {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const auth = useMutation({
    mutationFn: async () => {
      const parsed = (isNew ? registerSchema : loginSchema).safeParse(form);
      if (!parsed.success) throw new Error('Kiểm tra email, tên và mật khẩu (tối thiểu 8 ký tự).');
      return post(isNew ? '/auth/register' : '/auth/login', parsed.data, authResponseSchema);
    },
    onSuccess: ({ token }) => { setToken(token); },
  });
  const field = (key: keyof typeof form, label: string, type: string) => (
    <label className="grid gap-1">
      {label}
      <input type={type} required value={form[key]}
        onChange={(e) => { setForm({ ...form, [key]: e.target.value }); }} />
    </label>
  );

  return (
    <main className="mx-auto max-w-sm p-4 pt-16">
      <h1 className="mb-6 text-3xl font-bold">Sổ thu chi</h1>
      <form className="sheet grid gap-3" onSubmit={(e) => { e.preventDefault(); auth.mutate(); }}>
        {isNew && field('name', 'Tên của bạn', 'text')}
        {field('email', 'Email', 'email')}
        {field('password', 'Mật khẩu', 'password')}
        {auth.error && <p role="alert" className="text-loss">{auth.error.message}</p>}
        <button className="btn" disabled={auth.isPending}>{isNew ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
      </form>
      <button className="mt-3 underline" onClick={() => { setIsNew(!isNew); auth.reset(); }}>
        {isNew ? 'Tôi đã có tài khoản' : 'Tạo tài khoản mới'}
      </button>
    </main>
  );
}
