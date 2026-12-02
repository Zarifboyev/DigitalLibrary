import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError, User } from "../data/books";

type Credentials = { email: string; password: string };
type Registration = Credentials & { name: string };

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (credentials: Credentials) => Promise<void>;
  register: (details: Registration) => Promise<void>;
  logout: () => void;
};

const TOKEN_KEY = "digitallibrary-token";
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      setUser(null);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    api.me(token)
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (cause instanceof ApiError && cause.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
          return;
        }
        setError(cause instanceof Error ? cause.message : "Foydalanuvchini yuklab bo‘lmadi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function login(credentials: Credentials) {
    const result = await api.login(credentials);
    localStorage.setItem(TOKEN_KEY, result.token);
    setError(null);
    setUser(result.user);
    setToken(result.token);
  }

  async function register(details: Registration) {
    const result = await api.register(details);
    localStorage.setItem(TOKEN_KEY, result.token);
    setError(null);
    setUser(result.user);
    setToken(result.token);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setError(null);
  }

  const value = useMemo(
    () => ({ user, token, loading, error, login, register, logout }),
    [user, token, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
