// Все фильтры объединяются через И. Исходный массив не изменяется.
export function selectTasks(tasks, filters) {
  const query = (filters.q ?? '').trim().toLowerCase();
  return tasks.filter(task => {
    if (filters.completed !== null && task.completed !== filters.completed) return false;
    if (filters.priority !== null && task.priority !== filters.priority) return false;
    if (filters.categoryId !== null && task.categoryId !== filters.categoryId) return false;
    if (query !== '' && !task.title.toLowerCase().includes(query)) return false;
    return true;
  });
}

// Поиск по полю id, не по индексу. Возвращает задачу или null.
export function findTask(tasks, id) {
  return tasks.find(task => task.id === id) ?? null;
}

// КР3. Создание задачи: новый id — максимум плюс 1, completed всегда false. Исходный массив не изменяется.
export function createTask(tasks, value) {
  const id = tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
  return { id, title: value.title, completed: false, priority: value.priority, categoryId: value.categoryId };
}
