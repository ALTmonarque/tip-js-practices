// Предметные функции задач. React, DOM и сеть здесь не используются,
// входные данные не изменяются.

const PRIORITIES = ['low', 'medium', 'high'];

// Строгое преобразование категории из поля формы: '2' -> 2, но '2x', '', '1.5' отклоняются.
function parseCategoryId(raw) {
  if (typeof raw === 'number') return Number.isInteger(raw) ? raw : null;
  if (typeof raw === 'string' && /^\d+$/.test(raw.trim())) return Number(raw.trim());
  return null;
}

export function validateTaskDraft(draft, categories) {
  const errors = {};

  const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
  if (title.length < 1 || title.length > 100) {
    errors.title = 'Название должно содержать от 1 до 100 символов.';
  }

  if (!PRIORITIES.includes(draft?.priority)) {
    errors.priority = 'Выберите приоритет: низкий, средний или высокий.';
  }

  const categoryId = parseCategoryId(draft?.categoryId);
  if (categoryId === null || !categories.some(category => category.id === categoryId)) {
    errors.categoryId = 'Выберите существующую категорию.';
  }

  if (Object.keys(errors).length > 0) return { valid: false, value: null, errors };
  return { valid: true, value: { title, priority: draft.priority, categoryId }, errors: {} };
}

// Пустое значение фильтра отключает условие; непустые условия объединяются через И.
export function selectTasks(tasks, filters) {
  const query = (filters.q ?? '').trim().toLowerCase();
  return tasks.filter(task => {
    if (query !== '' && !task.title.toLowerCase().includes(query)) return false;
    // Boolean('false') === true, поэтому строки сравниваются явно.
    if (filters.completed === 'true' && task.completed !== true) return false;
    if (filters.completed === 'false' && task.completed !== false) return false;
    if (filters.priority !== '' && task.priority !== filters.priority) return false;
    if (filters.categoryId !== '' && String(task.categoryId) !== filters.categoryId) return false;
    return true;
  });
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  return { total, completed, active: total - completed };
}

export function addTask(tasks, value, id) {
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) {
    throw new RangeError('id должен быть положительным целым числом.');
  }
  if (tasks.some(task => task.id === id)) {
    throw new RangeError(`Задача с id ${id} уже существует.`);
  }
  return [...tasks, {
    id,
    title: value.title,
    completed: false,
    priority: value.priority,
    categoryId: value.categoryId,
  }];
}

export function updateTask(tasks, id, value) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => (task.id === id
    ? { ...task, title: value.title, priority: value.priority, categoryId: value.categoryId }
    : task));
}

export function toggleTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.map(task => (task.id === id ? { ...task, completed: !task.completed } : task));
}

export function removeTask(tasks, id) {
  if (!tasks.some(task => task.id === id)) return tasks;
  return tasks.filter(task => task.id !== id);
}

// Следующий учебный id: максимум полного массива плюс 1 (для пустого массива — 1).
export function getNextId(tasks) {
  return tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
}
