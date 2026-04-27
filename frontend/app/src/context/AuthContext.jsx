import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { clearSession, getSession, saveSession } from "../lib/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getSession());
  const [bootstrapping, setBootstrapping] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      const existing = getSession();
      if (!existing?.accessToken) {
        setBootstrapping(false);
        return;
      }

      try {
        const user = await api.getProfile();
        const updated = { ...existing, user };
        saveSession(updated);
        setSession(updated);
      } catch {
        clearSession();
        setSession(null);
      } finally {
        setBootstrapping(false);
      }
    }

    bootstrap();
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.accessToken ?? null,
      refreshToken: session?.refreshToken ?? null,
      bootstrapping,
      isAuthenticated: Boolean(session?.accessToken),
      isAdmin: session?.user?.role === "admin",
      isOrganizer: ["organizer", "admin"].includes(session?.user?.role),
      async login(credentials) {
        const response = await api.login(credentials);
        const next = {
          user: response.user,
          accessToken: response.access_token,
          refreshToken: response.refresh_token
        };
        saveSession(next);
        setSession(next);
        return response;
      },
      async register(payload) {
        return api.register(payload);
      },
      async refreshProfile() {
        const user = await api.getProfile();
        const current = getSession();
        const next = { ...current, user };
        saveSession(next);
        setSession(next);
        return user;
      },
      logout() {
        clearSession();
        setSession(null);
      }
    }),
    [bootstrapping, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return value;
}
