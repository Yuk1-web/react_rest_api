export const API_URL = process.env.REACT_APP_API_URL;

if (!API_URL) {
  throw new Error("Не задана переменная REACT_APP_API_URL в файле .env");
}