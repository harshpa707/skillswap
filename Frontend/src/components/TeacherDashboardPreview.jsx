import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import {
  getAcceptedConnections,
  getPendingReceivedRequests,
} from "../utils/skillRequests";

function getSkills(user) {
  if (Array.isArray(user?.skills)) {
    return user.skills.filter(
      (skill) => typeof skill === "string" && skill.trim()
    );
  }

  return typeof user?.skills === "string"
    ? user.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
    : [];
}

function TeacherDashboardPreview() {
  const { user: teacher } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    api.get("/requests")
      .then(({ data }) => {
        if (!ignore) {
          setRequests(data.requests);
          setError("");
        }
      })
      .catch((error) => {
        console.error("Unable to load teacher requests:", error);
        if (!ignore) {
          setError(
            error.response?.data?.message ||
              "Unable to load teacher requests."
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const skills = useMemo(() => getSkills(teacher), [teacher]);
  const incomingRequests = useMemo(
    () =>
      getPendingReceivedRequests(requests, teacher).sort(
        (first, second) =>
          new Date(second.createdAt || 0).getTime() -
          new Date(first.createdAt || 0).getTime()
      ),
    [requests, teacher]
  );
  const connections = useMemo(
    () => getAcceptedConnections(requests, teacher),
    [requests, teacher]
  );
  const stats = [
    {
      label: "My Skills",
      value: skills.length,
      icon: "bi-lightbulb",
      color: "orange",
      path: "/my-skills",
    },
    {
      label: "New Requests",
      value: incomingRequests.length,
      icon: "bi-inbox",
      color: "green",
      path: "/requests",
    },
    {
      label: "Connections",
      value: connections.length,
      icon: "bi-people",
      color: "purple",
      path: "/dashboard",
    },
  ];

  return (
    <section className="teacher-dashboard-preview">
      <div className="teacher-preview-header">
        <h2>Teacher Dashboard Preview</h2>
        <Link to="/dashboard">
          View Dashboard <i className="bi bi-arrow-right"></i>
        </Link>
      </div>

      <div className="teacher-preview-window">
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <nav className="teacher-preview-sidebar" aria-label="Teacher dashboard">
          <Link className="active" to="/dashboard">
            <i className="bi bi-grid"></i>
            Dashboard
          </Link>
          <Link to="/my-skills">
            <i className="bi bi-journal-bookmark"></i>
            My Skills
          </Link>
          <Link to="/requests">
            <i className="bi bi-inbox"></i>
            My Requests
          </Link>
          <Link to="/messages">
            <i className="bi bi-chat-dots"></i>
            Messages
          </Link>
          <Link to="/settings">
            <i className="bi bi-gear"></i>
            Settings
          </Link>
        </nav>

        <div className="teacher-preview-content">
          <div className="teacher-preview-welcome">
            <h3>Welcome, {teacher?.name || "Teacher"}! 👋</h3>
            <p>Keep inspiring learners around the world.</p>
          </div>

          <div className="teacher-preview-stats">
            {stats.map((stat) => (
              <Link
                to={stat.path}
                className="teacher-preview-stat"
                key={stat.label}
              >
                <span className={`teacher-preview-stat-icon ${stat.color}`}>
                  <i className={`bi ${stat.icon}`}></i>
                </span>
                <span>
                  <strong>{stat.value}</strong>
                  <small>{stat.label}</small>
                </span>
              </Link>
            ))}
          </div>

          <div className="teacher-preview-activity">
            <div className="teacher-preview-activity-heading">
              <h4>Recent Activity</h4>
              <Link to="/requests">View All</Link>
            </div>

            {incomingRequests.length ? (
              incomingRequests.slice(0, 2).map((request) => (
                <div className="teacher-preview-request" key={request.id}>
                  <span className="teacher-request-icon">
                    <i className="bi bi-person"></i>
                  </span>
                  <span className="teacher-request-copy">
                    <strong>
                      {request.from?.name || "A learner"} requested{" "}
                      {request.skill || "a skill"}.
                    </strong>
                    <small>Pending response</small>
                  </span>
                  <Link to="/requests">Review</Link>
                </div>
              ))
            ) : (
              <p className="teacher-preview-empty">
                No new learner requests yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default TeacherDashboardPreview;
