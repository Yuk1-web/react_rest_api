import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button disabled={pending}>
      {pending ? "Сохраняем…" : "Добавить"}
    </button>
  );
}

export function AddTaskForm({ onAdd, onOptimistic }) {
  const inputId = useId();

  const [state, formAction] = useActionState(
    async (previousState, formData) => {
      const text = String(formData.get("text") ?? "").trim();

      if (!text) {
        return {
          error: "Введите текст задачи",
          text: "",
        };
      }

      const temporaryTask = {
        id: `temporary-${Date.now()}`,
        text,
        done: false,
      };

      onOptimistic(temporaryTask);

      try {
        await onAdd(text);

        return {
          error: null,
          text: "",
        };
      } catch (err) {
        return {
          error: err.message,
          text,
        };
      }
    },
    {
      error: null,
      text: "",
    }
  );

  return (
    <form action={formAction}>
      <label htmlFor={inputId} className="sr">
        Новая задача
      </label>

      <input
        id={inputId}
        name="text"
        type="text"
        defaultValue={state.text}
        placeholder="Новая задача"
      />

      <SubmitButton />

      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
