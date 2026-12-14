import express, { Router } from 'express';
import { ApiError } from './errors.js';
import { parseFilters, parsePositiveId, validateTaskDraft } from './validation.js';

export function createRouter(store) {
  const router = Router({ caseSensitive: true });
  router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));

  router.get('/categories', (req, res) => {
    const data = store.listCategories();
    res.json({ data, meta: { total: data.length } });
  });

  router.get('/tasks', (req, res) => {
    // Строка запроса разбирается вручную, чтобы проверить неизвестные и повторяющиеся параметры.
    const searchParams = new URL(req.originalUrl, 'http://localhost').searchParams;
    const filters = parseFilters(searchParams);
    const data = store.listTasks(filters);
    res.json({ data, meta: { total: data.length, filters } });
  });

  // КР3, задание 4: POST /api/tasks. express.json() разбирает JSON; некорректный JSON даёт 400 INVALID_JSON.
  router.post('/tasks', express.json(), (req, res) => {
    const { valid, value, errors } = validateTaskDraft(req.body, store.listCategories());
    if (!valid) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Данные задачи не прошли проверку.', errors);
    }
    const task = store.addTask(value);
    res.status(201).location(`/api/tasks/${task.id}`).json({ data: task });
  });

  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      throw new ApiError(400, 'INVALID_ID', 'id должен быть положительным целым числом.');
    }
    const task = store.getTask(id);
    if (task === null) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
    }
    res.json({ data: task });
  });

  // Известные пути с другим методом получают 405. Маршруты GET выше уже обслуживают HEAD,
  // OPTIONS обработан приложением. Неизвестные пути сюда не попадают и дают 404.
  const methodNotAllowed = (req, res, next) => {
    res.set('Allow', req.path === '/tasks' ? 'GET, HEAD, POST, OPTIONS' : 'GET, HEAD, OPTIONS');
    next(new ApiError(405, 'METHOD_NOT_ALLOWED', `Метод ${req.method} не поддерживается для этого пути.`));
  };
  for (const path of ['/health', '/categories', '/tasks', '/tasks/:id']) {
    router.all(path, methodNotAllowed);
  }

  return router;
}
