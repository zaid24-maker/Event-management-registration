"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    // Restore the session using the browser's httpOnly cookie.
    let active = true;

    api("/api/auth/me")
      .then((organization) => {
        if (active) setOrg(organization);
      })
      .catch((error) => {
        if (!active) return;
        setOrg(null);
        if (error.status !== 401) setAuthError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(email, password) {
    setAuthError("");
    const result = await api("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setOrg(result.organization);
    return result.organization;
  }

  async function register(formData) {
    setAuthError("");
    const result = await api("/api/auth/register", {
      method: "POST",
      body: formData,
    });
    setOrg(result.organization);
    return result.organization;
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    setOrg(null);
  }

  return (
    <AuthContext.Provider
      value={{ org, loading, authError, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
