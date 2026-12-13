import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authservice.js";
import { readSession, saveSession, SESSION_EVENT, STORAGE_KEY } from "../services/session.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);

  useEffect(() => {
    const sync = () => setUser(readSession());
    const onStorage = (event) => { if (event.key === STORAGE_KEY) sync(); };
    window.addEventListener(SESSION_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SESSION_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      signIn: async (email, password) => saveSession(await authService.login({ email, password })),
      acceptInvitation: async (token, values) => saveSession(await authService.acceptInvitation(token, values)),
      signOut: async () => {
        try {
          await authService.logout();
        } catch (error) {
          console.error("Logout request failed.", error);
        } finally {
          saveSession(null);
        }
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
