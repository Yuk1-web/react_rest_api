import {
  useCallback, useDeferredValue, useMemo,
  useOptimistic, useRef, useState,
  useTransition,
} from "react";
import { useSearchParams } from "react-router";
import { useTasks } from "../TasksContext.jsx";
import { AddTaskForm } from "../components/AddTaskForm.jsx";
import { SearchBox } from "../components/SearchBox.jsx";
import { TaskList } from "../components/TaskList.jsx";

export default function HomePage() {
  const {
    tasks, loading, error,
    addTask, toggleTask, removeTask,
    reloadTasks,
  } = useTasks();

  const [optimisticTasks, addOptimisticTask] = useOptimistic(
    tasks,
    (currentTasks, newTask) => [
      ...currentTasks,
      { ...newTask, pending: true },
    ]
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const rawFilter = searchParams.get("filter");
  const filter = ["active", "done"].includes(rawFilter)
    ? rawFilter
    : "all";

  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("none"); // "none" | "asc" | "desc"
  const [actionError, setActionError] = useState(null);
  const deferredQuery = useDeferredValue(query);
  const [isPending, startTransition] = useTransition();
  const searchRef = useRef(null);

  function changeFilter(key) {
    startTransition(() => setSearchParams(key === "all" ? {} : { filter: key }));
  }

  const handleAdd = useCallback(
    (text) => addTask(text),
    [addTask]
  );

  const handleToggle = useCallback(
    async (task) => {
      setActionError(null);
      try {
        await toggleTask(task);
      } catch (err) {
        setActionError(err.message);
      }
    },
    [toggleTask]
  );

  const handleRemove = useCallback(
    async (id) => {
      if (!window.confirm("Вы действительно хотите удалить задачу?")) {
        return;
      }

      setActionError(null);
      try {
        await removeTask(id);
      } catch (err) {
        setActionError(err.message);
      }
    },
    [removeTask]
  );

  const visibleTasks = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const filtered = optimisticTasks.filter((t) => {
      const byFilter = filter === "all" || (filter === "done" ? t.done : !t.done);
      return byFilter && t.text.toLowerCase().includes(q);
    });

    if (sortOrder === "none") {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      const comparison = a.text.localeCompare(b.text, "ru", { sensitivity: "base" });
      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [optimisticTasks, deferredQuery, filter, sortOrder]);

  const totalCount = optimisticTasks.length;
  const doneCount = useMemo(
    () => optimisticTasks.filter((t) => t.done).length,
    [optimisticTasks]
  );
  const activeCount = totalCount - doneCount;

  if (loading) {
    return <p>Загружаем задачи…</p>;
  }

  if (error) {
    return (
      <div>
        <p className="error">Ошибка загрузки: {error}</p>
        <button onClick={reloadTasks}>Повторить</button>
      </div>
    );
  }

  return (
    <>
      <AddTaskForm onAdd={handleAdd} onOptimistic={addOptimisticTask} />
      {actionError && <p className="error">{actionError}</p>}

      <div className="toolbar">
        <SearchBox ref={searchRef} value={query} onChange={setQuery} />
        <button onClick={() => searchRef.current.clear()}>Сбросить</button>
      </div>

      <div className="tabs">
        {[["all", "Все"], ["active", "Активные"], ["done", "Готовые"]].map(([key, label]) => (
          <button
            key={key}
            className={filter === key ? "active" : ""}
            onClick={() => changeFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="tabs">
        <span>Сортировка: </span>
        <button
          className={sortOrder === "none" ? "active" : ""}
          onClick={() => setSortOrder("none")}
        >
          По умолчанию
        </button>
        <button
          className={sortOrder === "asc" ? "active" : ""}
          onClick={() => setSortOrder("asc")}
        >
          По возрастанию (А → Я)
        </button>
        <button
          className={sortOrder === "desc" ? "active" : ""}
          onClick={() => setSortOrder("desc")}
        >
          По убыванию (Я → А)
        </button>
      </div>

      <p className="muted">
        Всего: {totalCount}, выполнено: {doneCount}, активных: {activeCount}
        {isPending && " · обновляем…"}
      </p>

      <TaskList tasks={visibleTasks} onToggle={handleToggle} onRemove={handleRemove} />
    </>
  );
}
