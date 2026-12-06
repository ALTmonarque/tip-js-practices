import { useState } from 'react';
import { tasks as initialTasks, categories } from './data.js';
import { createInitialFilters } from './variant.js';
import {
  addTask, getNextId, getTaskStats, removeTask, selectTasks, toggleTask, updateTask,
} from './domain/task-service.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStats from './components/TaskStats.jsx';

export default function App() {
  // Владелец общего состояния: задачи, фильтры и id редактируемой записи.
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  // Производные данные вычисляются при каждом рендере и не хранятся в состоянии.
  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = tasks.find(task => task.id === editingId) ?? null;

  function handleSave(value) {
    if (editingId === null) {
      // Новый id считается внутри обновления по актуальному полному массиву.
      setTasks(previous => addTask(previous, value, getNextId(previous)));
      setMessage('Задача добавлена.');
      return true;
    }
    if (!tasks.some(task => task.id === editingId)) {
      setEditingId(null);
      return false; // редактируемой задачи уже нет
    }
    setTasks(previous => updateTask(previous, editingId, value));
    setEditingId(null);
    setMessage('Задача изменена.');
    return true;
  }

  function handleToggle(id) {
    setTasks(previous => toggleTask(previous, id));
    setMessage('Статус задачи изменён.');
  }

  function handleDelete(id) {
    // Подтверждение выполняется до setTasks, а не внутри функции обновления.
    if (!window.confirm('Удалить задачу?')) return;
    setTasks(previous => removeTask(previous, id));
    if (editingId === id) setEditingId(null);
    setMessage('Задача удалена.');
  }

  return (
    <main>
      <h1>Задачи на React</h1>
      <p>ПР7: данные в памяти. Обновление страницы восстанавливает исходный набор.</p>
      <p role="status">{message}</p>
      <TaskStats stats={stats} />
      <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
      <TaskForm
        key={editingId ?? 'new'}
        categories={categories}
        initialTask={editingTask}
        onSave={handleSave}
        onCancel={() => setEditingId(null)}
      />
      <TaskList
        tasks={visibleTasks}
        totalCount={tasks.length}
        categories={categories}
        onToggle={handleToggle}
        onEdit={setEditingId}
        onDelete={handleDelete}
      />
    </main>
  );
}
