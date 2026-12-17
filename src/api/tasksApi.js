import { API_URL } from "../config.js";

const TASKS_URL = `${API_URL}/tasks`;

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getTasks(signal) {
  return request(TASKS_URL, { signal });
}

export function createTask(task) {
  return request(TASKS_URL, {
    method: "POST",
    body: JSON.stringify(task),
  });
}

export function updateTask(id, changes) {
  return request(`${TASKS_URL}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteTask(id) {
  return request(`${TASKS_URL}/${id}`, {
    method: "DELETE",
  });
}
