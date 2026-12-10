const TOKEN_KEY = "token";
const USER_KEY = "user";

// Rôles de l'API (colonne utilisateurs.role) → espace de l'application.
export const ROLE_SPACES = {
  administrateur: { key: "admin", home: "/admin/dashboard" },
  educateur: { key: "edu", home: "/edu/dashboard" },
  parent: { key: "parent", home: "/parent/dashboard" },
};

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) ?? null;
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function updateStoredUser(patch) {
  const user = getUser();
  if (user) localStorage.setItem(USER_KEY, JSON.stringify({ ...user, ...patch }));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/** Espace ("admin" | "edu" | "parent") de l'utilisateur connecté, ou null. */
export function currentSpace() {
  const user = getUser();
  return getToken() && user ? ROLE_SPACES[user.role]?.key ?? null : null;
}

export function homeFor(user) {
  return ROLE_SPACES[user?.role]?.home ?? "/login";
}
