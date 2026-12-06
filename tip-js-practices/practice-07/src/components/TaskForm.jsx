import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

function createDraft(initialTask, categories) {
  if (initialTask) {
    return {
      title: initialTask.title,
      priority: initialTask.priority,
      categoryId: String(initialTask.categoryId), // значение select — строка
    };
  }
  return { title: '', priority: 'medium', categoryId: String(categories[0]?.id ?? '') };
}

export default function TaskForm({ categories, initialTask, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => createDraft(initialTask, categories));
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const isEditing = Boolean(initialTask);

  const update = field => event => setDraft(previous => ({ ...previous, [field]: event.target.value }));

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    if (!result.valid) {
      setSaveError('');
      return; // введённые данные сохраняются
    }
    const saved = onSave(result.value);
    if (saved === false) {
      setSaveError('Не удалось сохранить задачу. Проверьте, что она ещё существует.');
      return;
    }
    setSaveError('');
    // После редактирования форму пересоздаёт App (смена key); после создания очищаем сами.
    if (!isEditing) setDraft(createDraft(null, categories));
  }

  const describe = field => (errors[field] ? `error-${field}` : undefined);

  return (
    <section aria-label="Форма задачи">
      <h2>{isEditing ? 'Редактирование задачи' : 'Новая задача'}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="task-title">Название</label>
        <input
          id="task-title"
          type="text"
          value={draft.title}
          onChange={update('title')}
          aria-invalid={errors.title ? 'true' : 'false'}
          aria-describedby={describe('title')}
        />
        {errors.title && <p id="error-title" className="error">{errors.title}</p>}

        <label htmlFor="task-priority">Приоритет</label>
        <select
          id="task-priority"
          value={draft.priority}
          onChange={update('priority')}
          aria-invalid={errors.priority ? 'true' : 'false'}
          aria-describedby={describe('priority')}
        >
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
        </select>
        {errors.priority && <p id="error-priority" className="error">{errors.priority}</p>}

        <label htmlFor="task-category">Категория</label>
        <select
          id="task-category"
          value={draft.categoryId}
          onChange={update('categoryId')}
          aria-invalid={errors.categoryId ? 'true' : 'false'}
          aria-describedby={describe('categoryId')}
        >
          {categories.map(category => (
            <option key={category.id} value={String(category.id)}>{category.name}</option>
          ))}
        </select>
        {errors.categoryId && <p id="error-categoryId" className="error">{errors.categoryId}</p>}

        {saveError && <p role="alert">{saveError}</p>}

        <div className="actions">
          <button type="submit">{isEditing ? 'Сохранить изменения' : 'Добавить задачу'}</button>
          {isEditing && <button type="button" onClick={onCancel}>Отменить редактирование</button>}
        </div>
      </form>
    </section>
  );
}
