import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import api from "../services/api";
import { AuthContext } from "./authContext";
import { listenForNotifications } from "../services/notificationService";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const socketRef = useRef(null);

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

  const connectSocket = useCallback(() => {
    if (!user?.id || !user?.role) return null;
    if (socketRef.current) return socketRef.current;

    const socketUrl = new URL(
      api.defaults.baseURL || "/api",
      window.location.origin
    ).origin;
    const connection = io(socketUrl, { withCredentials: true });
    const handleConnectError = (error) => {
      console.error("Unable to connect to chat:", error.message);
    };

    connection.on("connect_error", handleConnectError);
    socketRef.current = connection;
    return connection;
  }, [user?.id, user?.role]);

  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (user?.id && user?.role) {
      connectSocket();
    }
  }, [connectSocket, user?.id, user?.role]);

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
      value={{
        user,
        setUser,
        loading,
        authError,
        refreshUser,
        logout,
        connectSocket,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
