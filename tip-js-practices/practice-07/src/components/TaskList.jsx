import TaskItem from './TaskItem.jsx';

// tasks — уже отфильтрованные записи; totalCount нужен, чтобы отличить
// «задач нет совсем» от «ничего не найдено по фильтрам».
export default function TaskList({ tasks, categories, totalCount = tasks.length, onToggle, onEdit, onDelete }) {
  const names = new Map(categories.map(category => [category.id, category.name]));

  return (
    <section aria-label="Список задач">
      <h2>Задачи</h2>
      <p>Найдено: {tasks.length}</p>
      {tasks.length === 0 ? (
        <p>{totalCount === 0
          ? 'Список задач пуст. Добавьте первую задачу.'
          : 'Список задач пуст: по выбранным условиям ничего не найдено.'}</p>
      ) : (
        <ul>
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              categoryName={names.get(task.categoryId) ?? 'Без категории'}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
