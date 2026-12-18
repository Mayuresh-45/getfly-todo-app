import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { api } from '../services/apiClient.js';
import { PRIORITY_LABELS, STATUS_LABELS } from '../services/constants.js';
import { useAuth } from './AuthContext.jsx';

const TasksContext = createContext(null);

const PAGE_LIMIT = 100; // Backend maximum; keeps the list complete for the UI.
const MAX_PAGES = 20; // Safety bound so a misbehaving API can't loop forever.

// Walk every page so a user with more than one page of tasks still sees them all.
async function fetchAllTasks() {
  let page = 1;
  let collected = [];

  for (let guard = 0; guard < MAX_PAGES; guard += 1) {
    const data = await api.get(`/api/tasks?page=${page}&limit=${PAGE_LIMIT}`);
    collected = collected.concat(data.tasks ?? []);
    if (!data.pagination?.hasNextPage) break;
    page += 1;
  }

  return collected;
}

export function TasksProvider({ children }) {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [taskForm, setTaskForm] = useState({ open: false, task: null });

  // Latest tasks, so imperative handlers can read current values without
  // re-creating callbacks on every render.
  const tasksRef = useRef(tasks);
  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchAllTasks();
      setTasks(list);
    } catch (err) {
      // A 401 is handled globally (session cleared -> redirect to login).
      if (err?.status !== 401) {
        setError(err?.message || 'Could not load your tasks.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Load the signed-in user's tasks; clear everything on sign-out.
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setError('');
      setLoading(false);
      return;
    }
    reload();
  }, [user, reload]);

  // Auto-dismiss the transient success/error notice.
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  // --- Mutations -----------------------------------------------------------
  // createTask / updateTask throw so the task form can show inline errors.
  // The row-level actions swallow errors and surface a notice instead.

  const createTask = useCallback(async (draft) => {
    const data = await api.post('/api/tasks', draft);
    setTasks((prev) => [data.task, ...prev]);
    setNotice({ type: 'success', message: 'Task created.' });
    return data.task;
  }, []);

  const updateTask = useCallback(async (id, patch) => {
    const data = await api.put(`/api/tasks/${id}`, patch);
    setTasks((prev) => prev.map((task) => (task.id === id ? data.task : task)));
    return data.task;
  }, []);

  const setTaskStatus = useCallback(
    async (id, status) => {
      try {
        await updateTask(id, { status });
        setNotice({ type: 'success', message: `Status set to ${STATUS_LABELS[status]}.` });
      } catch (err) {
        if (err?.status !== 401) {
          setNotice({ type: 'error', message: err?.message || 'Could not update the task.' });
        }
      }
    },
    [updateTask]
  );

  const setTaskPriority = useCallback(
    async (id, priority) => {
      try {
        await updateTask(id, { priority });
        setNotice({ type: 'success', message: `Priority set to ${PRIORITY_LABELS[priority]}.` });
      } catch (err) {
        if (err?.status !== 401) {
          setNotice({ type: 'error', message: err?.message || 'Could not update the task.' });
        }
      }
    },
    [updateTask]
  );

  const toggleComplete = useCallback(
    async (id) => {
      const task = tasksRef.current.find((item) => item.id === id);
      if (!task) return;
      const nextStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
      try {
        await updateTask(id, { status: nextStatus });
        setNotice({
          type: 'success',
          message: nextStatus === 'DONE' ? 'Task completed.' : 'Task reopened.',
        });
      } catch (err) {
        if (err?.status !== 401) {
          setNotice({ type: 'error', message: err?.message || 'Could not update the task.' });
        }
      }
    },
    [updateTask]
  );

  const deleteTask = useCallback(async (id) => {
    try {
      await api.delete(`/api/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
      setNotice({ type: 'success', message: 'Task deleted.' });
    } catch (err) {
      if (err?.status !== 401) {
        setNotice({ type: 'error', message: err?.message || 'Could not delete the task.' });
      }
    }
  }, []);

  // --- Task form (create + edit) ------------------------------------------

  const openNewTask = useCallback(() => setTaskForm({ open: true, task: null }), []);
  const openEditTask = useCallback((task) => setTaskForm({ open: true, task }), []);
  const closeTaskForm = useCallback(() => setTaskForm({ open: false, task: null }), []);
  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo(
    () => ({
      tasks,
      loading,
      error,
      notice,
      clearNotice,
      reload,
      createTask,
      updateTask,
      setTaskStatus,
      setTaskPriority,
      toggleComplete,
      deleteTask,
      taskForm,
      openNewTask,
      openEditTask,
      closeTaskForm,
    }),
    [
      tasks,
      loading,
      error,
      notice,
      clearNotice,
      reload,
      createTask,
      updateTask,
      setTaskStatus,
      setTaskPriority,
      toggleComplete,
      deleteTask,
      taskForm,
      openNewTask,
      openEditTask,
      closeTaskForm,
    ]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasks must be used inside a TasksProvider');
  return ctx;
}
