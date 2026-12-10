import api from "./api";
import { clearSession, saveSession } from "./session";

export async function login(email, password) {
  const { data } = await api.post("/login", { email, password });
  saveSession(data.token, data.utilisateur);
  return data.utilisateur;
}

export async function logout() {
  try {
    await api.post("/logout");
  } finally {
    clearSession();
  }
}
