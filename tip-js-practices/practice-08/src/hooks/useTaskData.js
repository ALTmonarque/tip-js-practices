import { useCallback, useEffect, useRef, useState } from 'react';

// Хук владеет серверными данными: загрузка (GET) и изменение (POST/PATCH/DELETE)
// независимы друг от друга. api передаётся зависимостью, поэтому хук проверяется без сети.
export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);

  // Служебные ссылки: значения нужны сразу и не должны вызывать повторный рендер.
  const filtersRef = useRef(filters);        // актуальные фильтры для следующего GET
  const mutationBusyRef = useRef(false);     // немедленная блокировка повторной мутации
  const mutationControllerRef = useRef(null); // отмена текущей мутации при размонтировании
  const mountedRef = useRef(false);

  // Ключ зависимости: эффект запускается при изменении содержимого фильтров, а не ссылки.
  const filtersKey = JSON.stringify(filters);
  useEffect(() => { filtersRef.current = filters; });

  // Признак активности восстанавливается в setup, чтобы пережить повторный монтаж StrictMode.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      mutationControllerRef.current?.abort();
    };
  }, []);

  // Загрузка: при смене фильтров, api или счётчика обновлений.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setStatus('loading');
    setError(null);
    api.loadInitialData(filtersRef.current, { signal: controller.signal })
      .then(result => {
        if (!active) return; // устаревший успех игнорируется
        setSnapshot(result);
        setStatus('ready');
      })
      .catch(loadError => {
        if (!active) return; // отмена и устаревшая ошибка не меняют состояние
        setError(loadError);
        setStatus('error'); // последний снимок сохраняется
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [api, filtersKey, refreshToken]);

  // КР3, задание 2: три состояния для интерфейса — tasks (данные), isLoading (флаг загрузки), error (ошибка).
  const tasks = snapshot.tasks;
  const isLoading = status === 'loading';
  // ВРЕМЕННО для скриншота КР3: после снимка удалить.
  useEffect(() => { console.log(isLoading, tasks.length); }, [isLoading, tasks.length]);

  const refresh = useCallback(() => setRefreshToken(token => token + 1), []);

  // Общая функция мутации: возвращает Promise<boolean>.
  const mutate = useCallback(async operation => {
    if (mutationBusyRef.current) return false;
    mutationBusyRef.current = true;
    const controller = new AbortController();
    mutationControllerRef.current = controller;
    setPending(true);
    setMutationError(null);
    try {
      await operation({ signal: controller.signal });
    } catch (operationError) {
      if (controller.signal.aborted) return false; // размонтирование: состояние не трогаем
      setMutationError(operationError);
      return false;
    } finally {
      mutationBusyRef.current = false;
      if (mutationControllerRef.current === controller) mutationControllerRef.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
    if (controller.signal.aborted) return false;
    refresh(); // новый GET выполнит эффект с актуальными фильтрами
    return true;
  }, [refresh]);

  const saveTask = useCallback((id, value) => mutate(options => (
    id === null ? api.createTask(value, options) : api.updateTask(id, value, options)
  )), [api, mutate]);
  const toggleTask = useCallback(task => mutate(
    options => api.setTaskCompleted(task.id, !task.completed, options),
  ), [api, mutate]);
  const deleteTask = useCallback(id => mutate(options => api.deleteTask(id, options)), [api, mutate]);
  const resetData = useCallback(() => mutate(options => api.resetDemoData(options)), [api, mutate]);

  return {
    tasks, isLoading, error,
    snapshot, status, mutationError, pending,
    refresh, saveTask, toggleTask, deleteTask, resetData,
  };
}
