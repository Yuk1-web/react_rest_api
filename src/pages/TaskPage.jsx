import { Link, useNavigate, useParams } from "react-router";
import { useState } from "react";
import { useTasks } from "../TasksContext.jsx";

export default function TaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    tasks,
    loading,
    error,
    toggleTask,
    removeTask,
  } = useTasks();

  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) {
    return <p className="status">Загружаем задачу…</p>;
  }

  const task = tasks.find((item) => String(item.id) === id);

  if (!task) {
    return (
      <section>
        <p>Задача не найдена.</p>
        <Link to="/">← К списку</Link>
      </section>
    );
  }

  async function handleToggle() {
    setBusy(true);
    setActionError("");

    try {
      await toggleTask(task);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    if (!window.confirm("Вы действительно хотите удалить задачу?")) {
      return;
    }

    setBusy(true);
    setActionError("");

    try {
      await removeTask(task.id);
      navigate("/");
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>{task.text}</h2>
      <p>Статус: {task.done ? "выполнена" : "не выполнена"}</p>

      <button onClick={handleToggle} disabled={busy}>
        {task.done ? "Вернуть в работу" : "Отметить выполненной"}
      </button>

      {" "}
      <button
        onClick={() => navigate(`/tasks/${task.id}/edit`)}
        disabled={busy}
      >
        Редактировать
      </button>

      {" "}
      <button onClick={handleRemove} disabled={busy}>
        {busy ? "Подождите…" : "Удалить"}
      </button>

      {actionError && (
        <p className="status error" role="alert">
          {actionError}
        </p>
      )}

      {error && <p className="status error">{error}</p>}

      <div>
        <Link className="back" to="/">← К списку</Link>
      </div>
    </section>
  );
}
