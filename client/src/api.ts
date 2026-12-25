import { z } from 'zod';

const TOKEN = 'expense-token';
export const getToken = () => localStorage.getItem(TOKEN);
export const setToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN, token);
  else localStorage.removeItem(TOKEN);
  window.dispatchEvent(new Event('auth'));
};

const errorBody = z.object({ error: z.string() });

async function send(path: string, method: string, body?: unknown): Promise<Response> {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (res.ok) return res;
  if (res.status === 401 && token) setToken(null);
  const parsed = errorBody.safeParse(await res.json().catch(() => null));
  throw new Error(parsed.success ? parsed.data.error : `Lỗi ${String(res.status)}. Kiểm tra server API.`);
}

/** Every response is validated, so its type is proven at runtime. */
export async function get<S extends z.ZodType>(path: string, schema: S): Promise<z.output<S>> {
  const res = await send(path, 'GET');
  return schema.parse(await res.json());
}
export async function post<S extends z.ZodType>(path: string, body: unknown, schema: S): Promise<z.output<S>> {
  const res = await send(path, 'POST', body);
  return schema.parse(await res.json());
}
export async function mutate(path: string, method: 'POST' | 'PUT' | 'DELETE', body?: unknown): Promise<void> {
  await send(path, method, body);
}
