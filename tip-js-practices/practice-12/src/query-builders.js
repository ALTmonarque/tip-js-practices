export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

// В LIKE/ILIKE символы %, _ и \ имеют специальный смысл. API ПР10 выполнял
// буквальный поиск подстроки, поэтому перед добавлением % их нужно экранировать.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters) {
  const conditions = [];
  const values = [];
  const add = (sql, value) => {
    values.push(value);
    conditions.push(sql.replace('?', `$${values.length}`));
  };

  if (filters.completed !== null && filters.completed !== undefined) add('completed = ?', filters.completed);
  if (filters.priority !== null && filters.priority !== undefined) add('priority = ?', filters.priority);
  if (filters.categoryId !== null && filters.categoryId !== undefined) add('category_id = ?', filters.categoryId);
  if (filters.q) add("title ILIKE ? ESCAPE '\\'", `%${escapeLikePattern(filters.q)}%`);

  const where = conditions.length > 0 ? `\nWHERE ${conditions.join(' AND ')}` : '';
  return {
    text: `SELECT ${taskColumns.trim()}\nFROM public.tasks${where}\nORDER BY id`,
    values,
  };
}

const UPDATE_COLUMNS = [
  ['title', 'title'],
  ['completed', 'completed'],
  ['priority', 'priority'],
  ['categoryId', 'category_id'],
];

export function buildUpdateTaskQuery(id, changes) {
  const unknown = Object.keys(changes).filter(name => !UPDATE_COLUMNS.some(([key]) => key === name));
  if (unknown.length > 0) throw new Error(`Неизвестные поля изменения: ${unknown.join(', ')}.`);

  const assignments = [];
  const values = [];
  for (const [key, column] of UPDATE_COLUMNS) {
    if (Object.hasOwn(changes, key)) {
      values.push(changes[key]);
      assignments.push(`${column} = $${values.length}`);
    }
  }
  if (assignments.length === 0) throw new Error('Нет полей для изменения.');

  values.push(id);
  return {
    text: `UPDATE public.tasks SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING ${taskColumns.trim()}`,
    values,
  };
}
