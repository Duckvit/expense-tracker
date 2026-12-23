import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { z } from 'zod';
import { env } from '../env.js';

const db = drizzle(env.DATABASE_URL);

try {
  const result = await db.execute(sql`
    select table_name from information_schema.tables
    where table_schema = 'public' order by table_name
  `);
  // Raw SQL returns untyped rows, so validate them
  const rows = z.array(z.object({ table_name: z.string() })).parse(result.rows);
  console.log('Connected. Tables:', rows.map((r) => r.table_name).join(', ') || '(none)');
} finally {
  await db.$client.end();
}
