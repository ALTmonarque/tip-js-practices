// КР4, задание 3: вывод SQL-текста, который строит сборщик запросов.
import { createPool } from '../src/db.js';
import { createPostgresStore } from '../src/store.js';
import { buildListTasksQuery } from '../src/query-builders.js';

const filters = { completed: false, priority: null, categoryId: null, q: '' };
const query = buildListTasksQuery(filters);

console.log('Фильтр:', JSON.stringify(filters));
console.log('SQL-текст:');
console.log(query.text);
console.log('Параметры:', query.values);

const connectionString = process.env.DATABASE_URL?.trim();
if (connectionString) {
  const pool = createPool(connectionString);
  try {
    const rows = await createPostgresStore(pool).listTasks(filters);
    console.log(`Выполнено в PostgreSQL: ${rows.length} невыполненных задач, id:`, rows.map(r => r.id).join(', '));
  } finally {
    await pool.end();
  }
}
