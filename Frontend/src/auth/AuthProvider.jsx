import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
      setAuthError("");
      return data.user;
    } catch (error) {
      if (error.response?.status === 401) {
        setUser(null);
        setAuthError("");
        return null;
      }

      setAuthError(
        error.response?.data?.message || "Unable to verify your login."
      );
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    setUser(null);
    setAuthError("");
  }, []);

  useEffect(() => {
    try {
      [
        "token",
        "currentUser",
        "isLoggedIn",
        "users",
        "skillRequests",
        "skillSwapMessages",
        "userSettings",
      ].forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.error("Unable to clear legacy browser data:", error);
    }

    Promise.resolve()
      .then(() => refreshUser())
      .catch((error) => {
        console.error("Unable to initialize authentication:", error);
      });
  }, [refreshUser]);

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, authError, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
