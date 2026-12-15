import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../auth/useAuth";

const UpcomingSessions = () => {
  const { connectSocket } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const { data } = await api.get("/sessions/my");

        const mySessions = data.sessions || [];

        // Sirf upcoming sessions show karo
        const upcoming = mySessions
          .filter(
            (session) =>
              new Date(session.startAt) >= new Date() &&
              ["Pending", "Confirmed"].includes(session.status)
          )
          .sort(
            (a, b) =>
              new Date(a.startAt) - new Date(b.startAt)
          );

        setSessions(upcoming);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Sessions load nahi ho paaye."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return undefined;

    let ignore = false;
    const refreshSessions = () => {
      api
        .get("/sessions/my")
        .then(({ data }) => {
          if (ignore) return;

          const upcoming = (data.sessions || [])
            .filter(
              (session) =>
                new Date(session.startAt) >= new Date() &&
                ["Pending", "Confirmed"].includes(session.status)
            )
            .sort(
              (first, second) =>
                new Date(first.startAt) - new Date(second.startAt)
            );

          setSessions(upcoming);
          setError("");
        })
        .catch((refreshError) => {
          if (!ignore) {
            setError(
              refreshError.response?.data?.message ||
                "Sessions load nahi ho paaye."
            );
          }
        });
    };

    socket.on("session:created", refreshSessions);
    socket.on("session:updated", refreshSessions);
    return () => {
      ignore = true;
      socket.off("session:created", refreshSessions);
      socket.off("session:updated", refreshSessions);
    };
  }, [connectSocket]);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });

  return (
    <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold mb-1">
            <i className="bi bi-calendar-check me-2 text-warning"></i>
            Upcoming Sessions
          </h5>
          <p className="text-muted small mb-0">
            Your scheduled learning sessions
          </p>
        </div>

        <a href="/sessions" className="btn btn-outline-warning btn-sm">
          View All
        </a>
      </div>

      {loading ? (
        <p className="text-muted mb-0">Loading sessions...</p>
      ) : error ? (
        <p className="text-danger mb-0">{error}</p>
      ) : sessions.length === 0 ? (
        <div className="text-center py-4">
          <i className="bi bi-calendar2-x fs-1 text-muted"></i>
          <h6 className="mt-2">No Upcoming Sessions</h6>
          <p className="text-muted small mb-3">
            Book a session with a teacher to start learning.
          </p>
          <a href="/explore" className="btn btn-warning btn-sm text-white">
            Explore Teachers
          </a>
        </div>
      ) : (
        <div className="row g-3">
          {sessions.map((session) => (
            <div className="col-12 col-md-6" key={session._id}>
              <div className="border rounded-3 p-3 h-100">
                <div className="d-flex justify-content-between align-items-start">
                  <h6 className="fw-bold mb-2">
                    {session.skill}
                  </h6>

                  <span
                    className={`badge ${
                      session.status === "Confirmed"
                        ? "bg-success"
                        : "bg-warning text-dark"
                    }`}
                  >
                    {session.status}
                  </span>
                </div>

                <p className="mb-2 text-muted small">
                  <i className="bi bi-person me-2"></i>
                  Teacher: {session.teacher?.name || "Teacher"}
                </p>

                <p className="mb-2 small">
                  <i className="bi bi-calendar3 me-2 text-warning"></i>
                  {formatDate(session.startAt)}
                </p>

                <p className="mb-2 small">
                  <i className="bi bi-clock me-2 text-warning"></i>
                  {formatTime(session.startAt)} –{" "}
                  {formatTime(session.endAt)}
                </p>

                <p className="mb-0 small text-muted">
                  Duration: {session.duration || 60} minutes
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UpcomingSessions;