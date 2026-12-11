
import { useCallback, useEffect, useState } from "react";
import {
  getMySessions,
  updateSessionStatus,
} from "../services/sessionService";


const MySessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchSessions = useCallback(async () => {
    try {
      setError("");
      const response = await getMySessions();
      setSessions(response.data.sessions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load sessions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");

      await updateSessionStatus(id, status);

      await fetchSessions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update session."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });

  const statusClass = (status) => {
    const classes = {
      Pending: "status-pending",
      Confirmed: "status-confirmed",
      Rejected: "status-rejected",
      Cancelled: "status-cancelled",
      Completed: "status-completed",
    };

    return classes[status] || "";
  };

  if (loading) {
    return <div className="session-loading">Loading sessions...</div>;
  }

  return (
    <div className="session-page">
      <div className="session-header">
        <div>
          <span className="session-eyebrow">MY LEARNING</span>
          <h2>My Sessions</h2>
          <p>Manage your learning sessions and booking requests.</p>
        </div>

        <button
          className="session-outline-btn"
          onClick={fetchSessions}
          type="button"
        >
          <i className="bi bi-arrow-clockwise"></i>
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="session-stats">
        <div className="session-stat-card">
          <span>Total Sessions</span>
          <h3>{sessions.length}</h3>
        </div>

        <div className="session-stat-card">
          <span>Pending</span>
          <h3>
            {sessions.filter((s) => s.status === "Pending").length}
          </h3>
        </div>

        <div className="session-stat-card">
          <span>Confirmed</span>
          <h3>
            {sessions.filter((s) => s.status === "Confirmed").length}
          </h3>
        </div>

        <div className="session-stat-card">
          <span>Completed</span>
          <h3>
            {sessions.filter((s) => s.status === "Completed").length}
          </h3>
        </div>
      </div>

      <div className="sessions-list">
        {sessions.length === 0 ? (
          <div className="session-empty">
            <i className="bi bi-calendar-x"></i>
            <h5>No sessions found</h5>
            <p>Your learning session bookings will appear here.</p>
          </div>
        ) : (
          sessions.map((session) => (
            <div className="session-card" key={session._id}>
              <div className="session-card-top">
                <div>
                  <span className="session-eyebrow">
                    LEARNING SESSION
                  </span>
                  <h5>{session.skill}</h5>
                </div>

                <span
                  className={`session-status ${statusClass(
                    session.status
                  )}`}
                >
                  {session.status}
                </span>
              </div>

              <div className="session-person">
                <div className="session-avatar">
                  <i className="bi bi-person-fill"></i>
                </div>

                <div>
                  <strong>
                    Teacher: {session.teacher?.name || "Teacher"}
                  </strong>
                  <p>
                    Student: {session.student?.name || "Student"}
                  </p>
                </div>
              </div>

              <div className="session-details">
                <div>
                  <i className="bi bi-calendar3"></i>
                  <span>{formatDate(session.startAt)}</span>
                </div>

                <div>
                  <i className="bi bi-clock"></i>
                  <span>
                    {formatTime(session.startAt)} –{" "}
                    {formatTime(session.endAt)}
                  </span>
                </div>

                <div>
                  <i className="bi bi-hourglass-split"></i>
                  <span>{session.duration} minutes</span>
                </div>
              </div>

              {session.message && (
                <div className="session-message">
                  <strong>Message:</strong> {session.message}
                </div>
              )}

              <div className="session-actions">
                {session.status === "Pending" && (
                  <>
                    <button
                      className="session-primary-btn"
                      disabled={updatingId === session._id}
                      onClick={() =>
                        handleStatus(session._id, "Confirmed")
                      }
                    >
                      Accept
                    </button>

                    <button
                      className="session-danger-btn"
                      disabled={updatingId === session._id}
                      onClick={() =>
                        handleStatus(session._id, "Rejected")
                      }
                    >
                      Reject
                    </button>
                  </>
                )}

                {session.status === "Confirmed" && (
                  <>
                    <button
                      className="session-danger-btn"
                      disabled={updatingId === session._id}
                      onClick={() =>
                        handleStatus(session._id, "Cancelled")
                      }
                    >
                      Cancel Session
                    </button>

                    <button
                      className="session-outline-btn"
                      disabled={updatingId === session._id}
                      onClick={() =>
                        handleStatus(session._id, "Completed")
                      }
                    >
                      Mark Completed
                    </button>
                  </>
                )}

                {updatingId === session._id && (
                  <span className="text-muted">Updating...</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MySessions;
