const base = 'http://localhost:4000/api';
let token = '';
async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  console.log(method, path, res.status, path.startsWith('/auth') ? '' : text.slice(0, 160));
  return text ? JSON.parse(text) : null;
}
const auth = await call('POST', '/auth/register', {
  email: `test${Date.now()}@example.com`, password: 'password123', name: 'Test',
});
token = auth.token;
const cats = await call('GET', '/categories');
const food = cats.find((c) => c.type === 'expense');
const tx = { categoryId: food.id, type: 'expense', amount: 50000, occurredOn: '2026-12-23' };
const made = await call('POST', '/transactions', tx);
await call('PATCH', `/transactions/${made.id}`, { note: 'Bữa trưa' });
await call('GET', '/transactions?month=2026-12');
await call('PUT', '/budgets', { categoryId: null, month: '2026-12', limitAmount: 3000000 });
await call('PUT', '/budgets', { categoryId: null, month: '2026-12', limitAmount: 4000000 });
await call('GET', '/budgets?month=2026-12');
console.log('--- các lỗi mong đợi: 400, 409, 409');
await call('POST', '/transactions', { ...tx, amount: -1 });
await call('POST', '/transactions', { ...tx, type: 'income' });
await call('DELETE', `/categories/${food.id}`);
