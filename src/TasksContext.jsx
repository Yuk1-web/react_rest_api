import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { tasksReducer } from "./tasksReducer.js";
import {
  getTasks,
  createTask as createTaskRequest,
  updateTask as updateTaskRequest,
  deleteTask as deleteTaskRequest,
} from "./api/tasksApi.js";

const TasksContext = createContext(null);

export function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(tasksReducer, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadTasks = useCallback(async (signal) => {
    setLoading(true);
    setError(null);

    try {
      const data = await getTasks(signal);
      if (!signal?.aborted) {
        dispatch({ type: "set", tasks: data });
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadTasks(controller.signal);
    return () => controller.abort();
  }, [loadTasks]);

  const addTask = useCallback(async (text) => {
    const created = await createTaskRequest({
      text,
      done: false,
    });
    dispatch({ type: "add", task: created });
    return created;
  }, []);

  const updateTask = useCallback(async (id, changes) => {
    const updated = await updateTaskRequest(id, changes);
    dispatch({ type: "update", task: updated });
    return updated;
  }, []);

  const toggleTask = useCallback(
    async (task) => {
      return updateTask(task.id, { done: !task.done });
    },
    [updateTask]
  );

  const removeTask = useCallback(async (id) => {
    await deleteTaskRequest(id);
    dispatch({ type: "remove", id });
  }, []);

  const value = useMemo(
    () => ({
      tasks,
      loading,
      error,
      addTask,
      updateTask,
      toggleTask,
      removeTask,
      reloadTasks: () => loadTasks(),
    }),
    [
      tasks,
      loading,
      error,
      addTask,
      updateTask,
      toggleTask,
      removeTask,
      loadTasks,
    ]
  );

  return (
    <TasksContext value={value}>
      {children}
    </TasksContext>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);

  if (!context) {
    throw new Error("useTasks нужно вызывать внутри TasksProvider");
  }

  return context;
}
