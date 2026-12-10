import axios from "axios";
import { clearSession, getToken } from "./session";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api",
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Session expirée ou révoquée : on repart de l'écran de connexion.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config?.url?.endsWith("/login");
    if (error.response?.status === 401 && !isLoginCall) {
      clearSession();
      window.location.assign("/login?expired=1");
    }
    return Promise.reject(error);
  },
);

/** Message lisible pour l'utilisateur à partir d'une erreur axios. */
export function apiErrorMessage(error, fallback = "Une erreur est survenue. Réessayez.") {
  const data = error?.response?.data;
  if (data?.errors) return Object.values(data.errors).flat()[0];
  if (data?.message) return data.message;
  if (error?.code === "ERR_NETWORK") return "Serveur injoignable. Vérifiez votre connexion.";
  return fallback;
}

/** Les endpoints paginés renvoient { data: [...] } ; certains renvoient directement un tableau. */
export function listFrom(response) {
  const body = response?.data;
  if (Array.isArray(body)) return body;
  return Array.isArray(body?.data) ? body.data : [];
}

/** URL publique d'un fichier du disque `public` Laravel (php artisan storage:link). */
export function storageUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  const origin = new URL(api.defaults.baseURL, window.location.origin).origin;
  return `${origin}/storage/${path.replace(/^\/+/, "")}`;
}

export default api;
