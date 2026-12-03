import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api.js";

const AuthContext = createContext(null);

function storedUser() {
  try { return JSON.parse(localStorage.getItem("rch_user") || "null"); }
  catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("rch_token");
    if (!token) { setReady(true); return; }
    api.get("/auth/me")
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem("rch_user", JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem("rch_token");
        localStorage.removeItem("rch_user");
        setUser(null);
      })
      .finally(() => setReady(true));
  }, []);

  const login = data => {
    localStorage.setItem("rch_token", data.token);
    localStorage.setItem("rch_user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const updateUser = nextUser => {
    setUser(nextUser);
    localStorage.setItem("rch_user", JSON.stringify(nextUser));
  };
  const logout = () => {
    localStorage.removeItem("rch_token");
    localStorage.removeItem("rch_user");
    setUser(null);
  };
  const value = useMemo(() => ({ user, ready, login, updateUser, logout, isAdmin: user?.role === "admin" || user?.role === "coadmin" }), [user, ready]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
