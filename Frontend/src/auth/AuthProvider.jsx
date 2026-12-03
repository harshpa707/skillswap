import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { AuthContext } from "./authContext";
import { listenForNotifications } from "../services/notificationService";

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

  useEffect(() => {
    if (!user || user.settings?.notifications === false) return undefined;

    let unsubscribe;
    let ignore = false;
    listenForNotifications((payload) => {
      if (!("Notification" in window) || Notification.permission !== "granted") {
        return;
      }

      const notification = new Notification(
        payload.notification?.title || "SkillSwap",
        {
          body: payload.notification?.body || "You have a new notification.",
          icon: "/favicon.svg",
        }
      );
      notification.onclick = () => {
        const url = payload.data?.url || "/dashboard";
        if (url.startsWith("/") && !url.startsWith("//")) {
          window.location.assign(url);
        }
        notification.close();
      };
    })
      .then((stopListening) => {
        if (ignore) stopListening();
        else unsubscribe = stopListening;
      })
      .catch((error) => {
        console.error("Unable to listen for push notifications:", error);
      });

    return () => {
      ignore = true;
      unsubscribe?.();
    };
  }, [user]);

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, authError, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
