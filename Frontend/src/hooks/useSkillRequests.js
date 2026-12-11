import { useEffect, useRef, useState } from "react";
import api from "../services/api";

const REFRESH_INTERVAL = 15_000;

export function useSkillRequests(enabled = true) {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const loggedError = useRef("");

  useEffect(() => {
    if (!enabled) return undefined;

    let ignore = false;
    let refreshing = false;

    const refresh = async () => {
      if (refreshing || document.visibilityState === "hidden") return;
      refreshing = true;

      try {
        const { data } = await api.get("/requests");
        if (!Array.isArray(data.requests)) {
          throw new Error("The server returned an invalid requests response.");
        }

        if (!ignore) {
          setRequests(data.requests);
          setError("");
          loggedError.current = "";
        }
      } catch (requestError) {
        const message =
          requestError.response?.data?.message ||
          "Unable to load your requests.";

        if (!ignore) {
          setError(message);
          if (loggedError.current !== message) {
            console.error("Unable to load skill requests:", requestError);
            loggedError.current = message;
          }
        }
      } finally {
        refreshing = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void refresh();
    };

    void refresh();
    const intervalId = window.setInterval(() => void refresh(), REFRESH_INTERVAL);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      ignore = true;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled]);

  return { requests, setRequests, error };
}
