import { createContext, useContext, useEffect, useState } from "react";
import { BASE_URL } from "../config";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("cx_auth_token") || "");
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("cx_auth_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("cx_auth_token")));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          throw new Error("UNAUTHORIZED");
        }
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (data?.user) {
          setUser(data.user);
          localStorage.setItem("cx_auth_user", JSON.stringify(data.user));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.message === "UNAUTHORIZED") {
          setToken("");
          setUser(null);
          localStorage.removeItem("cx_auth_token");
          localStorage.removeItem("cx_auth_user");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("cx_auth_token", newToken);
    localStorage.setItem("cx_auth_user", JSON.stringify(newUser));
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("cx_auth_user", JSON.stringify(updatedUser));
  };

  const logout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("cx_auth_token");
    localStorage.removeItem("cx_auth_user");
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
