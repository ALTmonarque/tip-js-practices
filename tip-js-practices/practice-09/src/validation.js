import { ApiError } from './errors.js';

const PRIORITIES = new Set(['low', 'medium', 'high']);
const ALLOWED_PARAMS = new Set(['completed', 'priority', 'categoryId', 'q']);

// raw: строка; результат: безопасное положительное целое либо null.
// Допускаются только десятичные цифры без знака, пробелов и ведущих нулей.
export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

function invalidQuery(message, details) {
  return new ApiError(400, 'INVALID_QUERY', message, details);
}

// URLSearchParams -> { completed: boolean|null, priority: string|null,
// categoryId: number|null, q: string }. Ошибка: ApiError(400, 'INVALID_QUERY', ...).
export function parseFilters(searchParams) {
  const filters = { completed: null, priority: null, categoryId: null, q: '' };

  for (const name of new Set(searchParams.keys())) {
    if (!ALLOWED_PARAMS.has(name)) throw invalidQuery(`Неизвестный параметр: ${name}.`, { param: name });
    if (searchParams.getAll(name).length > 1) throw invalidQuery(`Параметр ${name} указан несколько раз.`, { param: name });
  }

  if (searchParams.has('completed')) {
    const raw = searchParams.get('completed');
    if (raw !== 'true' && raw !== 'false') {
      throw invalidQuery('completed должен быть true или false.', { param: 'completed' });
    }
    filters.completed = raw === 'true';
  }

  if (searchParams.has('priority')) {
    const raw = searchParams.get('priority');
    if (!PRIORITIES.has(raw)) {
      throw invalidQuery('priority должен быть low, medium или high.', { param: 'priority' });
    }
    filters.priority = raw;
  }

  if (searchParams.has('categoryId')) {
    const id = parsePositiveId(searchParams.get('categoryId'));
    if (id === null) {
      throw invalidQuery('categoryId должен быть положительным целым числом.', { param: 'categoryId' });
    }
    filters.categoryId = id;
  }

  if (searchParams.has('q')) {
    const q = searchParams.get('q').trim();
    if (q.length > 100) throw invalidQuery('q не должен быть длиннее 100 символов.', { param: 'q' });
    filters.q = q;
  }

  return filters;
}

// КР3, задание 4. Проверка тела POST /api/tasks (draft).
// Возвращает { valid, value, errors }. title обязателен: строка, после trim() от 1 до 100 символов.
// priority необязателен (по умолчанию medium), categoryId необязателен (по умолчанию первая категория).
export function validateTaskDraft(draft, categories) {
  if (draft === null || typeof draft !== 'object' || Array.isArray(draft)) {
    return { valid: false, value: null, errors: { body: 'Тело запроса должно быть JSON-объектом (Content-Type: application/json).' } };
  }
  const errors = {};

  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  if (title.length < 1 || title.length > 100) {
    errors.title = 'title должен быть строкой от 1 до 100 символов (пробелы по краям не считаются).';
  }

  const priority = draft.priority ?? 'medium';
  if (!PRIORITIES.has(priority)) errors.priority = 'priority должен быть low, medium или high.';

  const categoryId = draft.categoryId ?? categories[0]?.id;
  if (!Number.isInteger(categoryId) || !categories.some(category => category.id === categoryId)) {
    errors.categoryId = 'categoryId должен быть id существующей категории.';
  }

  if (Object.keys(errors).length > 0) return { valid: false, value: null, errors };
  return { valid: true, value: { title, priority, categoryId }, errors: {} };
}
