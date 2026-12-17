import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useTasks } from "../TasksContext.jsx";

export default function EditTaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, loading, updateTask } = useTasks();

  const task = tasks.find((item) => String(item.id) === id);
  const [text, setText] = useState(task?.text ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading) {
    return <p className="status">Загружаем задачу…</p>;
  }

  if (!task) {
    return (
      <section>
        <p>Задача не найдена.</p>
        <Link to="/">На главную</Link>
      </section>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanText = text.trim();

    if (!cleanText) {
      setError("Название задачи не может быть пустым");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await updateTask(task.id, { text: cleanText });
      navigate(`/tasks/${task.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <h2>Редактирование задачи</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="task-text">Название задачи</label>
        <input
          id="task-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />

        <button disabled={saving}>
          {saving ? "Сохраняем…" : "Сохранить"}
        </button>
      </form>

      {error && <p className="status error">{error}</p>}

      <Link to={`/tasks/${task.id}`}>Отмена</Link>
    </section>
  );
}
