const STATUS_OPTIONS = [
  { value: '', label: 'Все' },
  { value: 'false', label: 'В работе' },
  { value: 'true', label: 'Завершенные' },
];
const EMPTY_FILTERS = { q: '', completed: '', priority: '', categoryId: '' };

export default function TaskFilters({ filters, categories, onChange }) {
  // Каждое поле управляется значением из состояния App.
  const update = field => event => onChange({ ...filters, [field]: event.target.value });

  return (
    <section aria-label="Фильтры">
      <h2>Фильтры</h2>

      <label htmlFor="filter-q">Поиск по названию</label>
      <input id="filter-q" type="search" value={filters.q} onChange={update('q')} />

      {/* КР3, задание 1: быстрый фильтр по статусу; активная кнопка выделяется классом и aria-pressed */}
      <div className="status-filter" role="group" aria-label="Статус задач">
        {STATUS_OPTIONS.map(option => (
          <button
            key={option.value}
            type="button"
            className={filters.completed === option.value ? 'active' : ''}
            aria-pressed={filters.completed === option.value}
            onClick={() => onChange({ ...filters, completed: option.value })}
          >
            {option.label}
          </button>
        ))}
      </div>

      <label htmlFor="filter-priority">Приоритет</label>
      <select id="filter-priority" value={filters.priority} onChange={update('priority')}>
        <option value="">Любой</option>
        <option value="low">Низкий</option>
        <option value="medium">Средний</option>
        <option value="high">Высокий</option>
      </select>

      <label htmlFor="filter-category">Категория</label>
      <select id="filter-category" value={filters.categoryId} onChange={update('categoryId')}>
        <option value="">Все</option>
        {categories.map(category => (
          <option key={category.id} value={String(category.id)}>{category.name}</option>
        ))}
      </select>

      <div className="actions">
        <button type="button" onClick={() => onChange({ ...EMPTY_FILTERS })}>Сбросить фильтры</button>
      </div>
    </section>
  );
}
