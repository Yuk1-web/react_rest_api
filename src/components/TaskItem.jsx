import { memo } from "react";
import { Link } from "react-router";

export const TaskItem = memo(function TaskItem({
  task,
  onToggle,
  onRemove,
}) {
  return (
    <li className={
      (task.done ? "done " : "") +
      (task.pending ? "pending " : "")
    }>
      <input
        type="checkbox"
        checked={task.done}
        disabled={task.pending}
        onChange={() => onToggle(task)}
      />

      <span>
        <Link to={"/tasks/" + task.id}>
          {task.text}
        </Link>
      </span>

      <button
        disabled={task.pending}
        onClick={() => onRemove(task.id)}
      >
        ✕
      </button>
    </li>
  );
});
