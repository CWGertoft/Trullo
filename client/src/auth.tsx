import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api, setToken, clearToken, getToken } from "./api";

type User = { id: string; email: string; role?: string };

type AuthCtx = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function loadUser() {
      const token = getToken();
      if (!token) return;
      try {
        const me = await api.me();
        setUser(me);
      } catch (err) {
        console.error("Kunde inte ladda användaren:", err);
        clearToken();
        setUser(null);
      }
    }
    loadUser();
  }, []);

  async function login(email: string, password: string) {
    const data = await api.login(email, password);
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
