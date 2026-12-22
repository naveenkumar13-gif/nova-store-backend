import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pool } from '../src/config/database.js';

try {
  if (process.env.SEED_INITIAL_CATALOG === 'true') {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM products');
    if (Number(total) === 0) {
      const seed = fileURLToPath(new URL('./seeds/seed_electronics.js', import.meta.url));
      const result = spawnSync(process.execPath, [seed], { stdio: 'inherit', env: process.env });
      if (result.error) throw result.error;
      if (result.status !== 0) throw new Error('Initial catalog seed failed');
    }
  }
} finally {
  await pool.end();
}
