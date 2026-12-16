
import { useEffect, useState } from "react";import "./CallHistory.css";
import api from "../../services/api";

const formatDuration = (seconds = 0) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
};

const formatDateTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getCallDetails = (call, currentUser) => {
  const isOutgoing =
    String(call.callerId) === String(currentUser.id) &&
    call.callerRole === String(currentUser.role).toLowerCase();

  let label = "Call";
  let icon = "bi-telephone";
  let color = "secondary";

  if (call.callType === "video") {
    label = "Video Call";
    icon = "bi-camera-video";
  } else {
    label = "Audio Call";
  }

  if (call.status === "missed") {
    label = "Missed " + label;
    icon = "bi-telephone-x";
    color = "danger";
  } else if (call.status === "rejected") {
    label = "Rejected " + label;
    icon = "bi-telephone-x";
    color = "danger";
  } else if (call.status === "cancelled") {
    label = "Cancelled " + label;
    color = "secondary";
  } else if (call.status === "completed") {
    color = "success";
  }

  return {
    label,
    icon,
    color,
    direction: isOutgoing ? "Outgoing" : "Incoming",
  };
};

export default function CallHistory({
  activeContact,
  currentUser,
}) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!activeContact?.id || !activeContact?.role) {
      setHistory([]);
      return;
    }

    let cancelled = false;

    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/calls/history", {
          params: {
            peerId: activeContact.id,
            peerRole: activeContact.role,
          },
        });

        if (!cancelled) {
          setHistory(response.data.history || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load call history"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchHistory();

    // Refresh history when a call is completed
    const handleHistoryUpdate = () => fetchHistory();

    window.addEventListener(
      "call-history-updated",
      handleHistoryUpdate
    );

    return () => {
      cancelled = true;
      window.removeEventListener(
        "call-history-updated",
        handleHistoryUpdate
      );
    };
  }, [activeContact?.id, activeContact?.role]);

  if (loading && history.length === 0) {
    return (
      <div className="text-center text-muted small py-3">
        Loading call history...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-danger small py-3">
        {error}
      </div>
    );
  }

  if (!history.length) return null;

  return (
    <div className="call-history-list">
      <div className="call-history-heading">
        <i className="bi bi-clock-history me-2"></i>
        Call History
      </div>

      {history.map((call) => {
        const details = getCallDetails(call, currentUser);

        return (
          <div className="call-history-item" key={call._id}>
            <div className={`call-history-icon ${details.color}`}>
              <i className={`bi ${details.icon}`}></i>
            </div>

            <div className="call-history-info">
              <div className="call-history-title">
                {details.label}
              </div>

              <div className="call-history-meta">
                {details.direction} · {formatDateTime(call.createdAt)}
              </div>

              <div className={`call-history-status ${details.color}`}>
                {call.status === "completed"
                  ? `Completed · ${formatDuration(call.duration)}`
                  : call.status === "missed"
                  ? "Missed"
                  : call.status === "rejected"
                  ? "Rejected"
                  : call.status === "cancelled"
                  ? "Cancelled"
                  : call.status === "ongoing"
                  ? "Ongoing"
                  : "Calling..."}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
