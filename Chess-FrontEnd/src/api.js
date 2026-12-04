export const API_CONTEXT_PATH = (
  import.meta.env.VITE_API_URL || "http://localhost:8080/api"
).replace(/\/+$/, "");
