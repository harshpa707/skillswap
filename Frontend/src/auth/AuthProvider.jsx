  import { useCallback, useEffect, useRef, useState } from "react";
  import { io } from "socket.io-client";
  import { toast, ToastContainer } from "react-toastify";
  import api from "../services/api";
  import { AuthContext } from "./authContext";
  import {
    listenForNotifications,
    syncNotificationToken,
  } from "../services/notificationService";

  export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState("");
    const socketRef = useRef(null);
    const [isMobileViewport, setIsMobileViewport] = useState(() =>
      window.matchMedia("(max-width: 767.98px)").matches
    );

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

    const notificationEventIds = useRef(new Set());
    const showNotification = useCallback((payload) => {
      const data = payload?.data || {};
      const eventId = data.eventId || payload?.eventId;

      if (eventId && notificationEventIds.current.has(eventId)) return;
      if (eventId) {
        notificationEventIds.current.add(eventId);
        window.setTimeout(
          () => notificationEventIds.current.delete(eventId),
          60_000
        );
      }

      const title =
        payload?.notification?.title ||
        payload?.title ||
        data.title ||
        "SkillSwap";
      const body =
        payload?.notification?.body ||
        payload?.body ||
        data.body ||
        "You have a new notification.";
      const url =
        typeof data.url === "string"
          ? data.url
          : typeof payload?.url === "string"
            ? payload.url
            : "/dashboard";

      if (
        document.visibilityState === "hidden" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const options = {
          body,
          icon: "/favicon.svg",
          data: { url, eventId },
        };
        const displayNotification = (registration) => {
          if (registration) {
            registration.showNotification(title, options).catch((error) => {
              console.error("Unable to show background notification:", error);
            });
            return;
          }

          const notification = new Notification(title, options);
          notification.onclick = () => {
            window.focus();
            if (url.startsWith("/") && !url.startsWith("//")) {
              window.location.assign(url);
            }
          };
        };

        if ("serviceWorker" in navigator) {
          navigator.serviceWorker
            .getRegistration("/")
            .then(displayNotification)
            .catch((error) => {
              console.error("Unable to access notification service worker:", error);
            });
        } else {
          displayNotification(null);
        }
      }

      toast.info(
        <div className="skillswap-notification-content">
          <strong>{title}</strong>
          <span>{body}</span>
        </div>,
        {
          className: "skillswap-notification",
          icon: <i className="bi bi-bell-fill" aria-hidden="true" />,
          onClick: () => {
            if (url.startsWith("/") && !url.startsWith("//")) {
              window.location.assign(url);
            }
          },
        }
      );
    }, []);

    useEffect(() => {
      const mobileViewport = window.matchMedia("(max-width: 767.98px)");
      const updateViewport = (event) => setIsMobileViewport(event.matches);

      mobileViewport.addEventListener("change", updateViewport);
      return () => mobileViewport.removeEventListener("change", updateViewport);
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
      if (!user?.id || user.settings?.notifications === false) return;

      syncNotificationToken().catch((error) => {
        console.error("Unable to refresh Firebase notification token:", error);
      });
    }, [user?.id, user?.settings?.notifications]);

    useEffect(() => {
      if (!user?.id || user.settings?.notifications === false) return undefined;

      const socket = connectSocket();
      if (!socket) return undefined;

      socket.on("notification:new", showNotification);
      return () => socket.off("notification:new", showNotification);
    }, [
      connectSocket,
      showNotification,
      user?.id,
      user?.role,
      user?.settings?.notifications,
    ]);

    useEffect(() => {
      if (!user || user.settings?.notifications === false) return undefined;

      let unsubscribe;
      let ignore = false;
      listenForNotifications(showNotification)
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
    }, [showNotification, user]);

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
        <ToastContainer
          position={isMobileViewport ? "top-center" : "bottom-right"}
          autoClose={6000}
          closeOnClick
          newestOnTop
          pauseOnFocusLoss
          pauseOnHover
          limit={4}
        />
      </AuthContext.Provider>
    );
  }
