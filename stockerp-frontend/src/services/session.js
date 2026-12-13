export const STORAGE_KEY = "stockerp.session";
export const SESSION_EVENT = "stockerp:session";

export function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    // les anciennes sessions de démonstration n'ont pas de token
    return session?.accessToken ? session : null;
  } catch (error) {
    console.error("Unable to read the saved STOCKERP session.", error);
    return null;
  }
}

// reçoit la réponse du backend : { accessToken, refreshToken, user }
export function saveSession(data) {
  const session = data ? { ...data.user, accessToken: data.accessToken, refreshToken: data.refreshToken } : null;
  if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
  return session;
}
