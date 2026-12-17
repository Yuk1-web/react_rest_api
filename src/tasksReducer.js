export function tasksReducer(tasks, action) {
  switch (action.type) {
    case "set":
      return action.tasks;

    case "add":
      return [...tasks, action.task];

    case "update":
      return tasks.map((task) =>
        task.id === action.task.id ? action.task : task
      );

    case "remove":
      return tasks.filter((task) => task.id !== action.id);

    default:
      return tasks;
  }
}
