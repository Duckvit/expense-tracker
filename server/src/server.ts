import { app } from './app.js';
import { env } from './env.js';

app.listen(env.PORT, (error) => {
  if (error) throw error;
  console.log(`API: http://localhost:${String(env.PORT)}`);
});
