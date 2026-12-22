import { readdir, readFile } from 'node:fs/promises';
import { pool } from '../src/config/database.js';

const directory = new URL('./migrations/', import.meta.url);
let connection;
try {
  connection = await pool.getConnection();
  const [[lock]] = await connection.query("SELECT GET_LOCK('nova_store_migrations', 60) AS acquired");
  if (lock.acquired !== 1) throw new Error('Could not acquire migration lock');
  await connection.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB`);
  const [applied] = await connection.query('SELECT name FROM schema_migrations');
  const completed = new Set(applied.map((row) => row.name));
  const files = (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort();
  for (const name of files) {
    if (completed.has(name)) continue;
    // Recover safely if a previous run completed an ALTER before recording it.
    let alreadyApplied = false;
    if (name === '009_add_brand_to_products.sql' || name === '010_add_product_image_to_order_items.sql') {
      const table = name.startsWith('009') ? 'products' : 'order_items';
      const column = name.startsWith('009') ? 'brand' : 'product_image';
      const [columns] = await connection.query(
        'SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?',
        [table, column]
      );
      alreadyApplied = columns.length > 0;
      if (alreadyApplied && name.startsWith('009')) {
        const [indexes] = await connection.query(
          "SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'products' AND index_name = 'idx_products_brand'"
        );
        if (!indexes.length) throw new Error('Brand column exists without its expected index');
      }
    }
    if (!alreadyApplied) await connection.query(await readFile(new URL(name, directory), 'utf8'));
    await connection.query('INSERT INTO schema_migrations (name) VALUES (?)', [name]);
    console.log('Applied migration:', name);
  }
} finally {
  if (connection) {
    try { await connection.query("SELECT RELEASE_LOCK('nova_store_migrations')"); }
    finally { connection.release(); }
  }
  await pool.end();
}
