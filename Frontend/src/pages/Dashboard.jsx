
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import DashboardPageLayout from "../components/DashboardPageLayout";
import {
  getAcceptedConnections,
  getPendingRequestsForUser,
} from "../utils/skillRequests";
import { useSiteContent } from "../content/siteContentState";

function Dashboard() {
  const { user: currentUser } = useAuth();
  const content = useSiteContent();
  const location = useLocation();
  const navigate = useNavigate();
  const showConnections = location.hash === "#my-connections-panel";
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const mySkills = useMemo(() => {
    if (Array.isArray(currentUser?.skills)) {
      return currentUser.skills.filter(
        (skill) => typeof skill === "string" && skill.trim()
      );
    }

    return typeof currentUser?.skills === "string"
      ? currentUser.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
      : [];
  }, [currentUser]);

  useEffect(() => {
    let ignore = false;
    api.get("/requests")
      .then(({ data }) => {
        if (!ignore) setRequests(data.requests);
      })
      .catch((requestError) => {
        console.error("Unable to load dashboard requests:", requestError);
        if (!ignore) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your requests."
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (showConnections && location.hash === "#my-connections-panel") {
      document
        .getElementById("my-connections-panel")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.hash, showConnections]);

  const toggleConnections = () => {
    const shouldShowConnections = !showConnections;
    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: shouldShowConnections ? "#my-connections-panel" : "",
      },
      { replace: true }
    );
  };

  const connections = useMemo(
    () => getAcceptedConnections(requests, currentUser),
    [currentUser, requests]
  );
  const pendingRequestCount = getPendingRequestsForUser(
    requests,
    currentUser
  ).length;

  const stats = [
    {
      title: "My Skills",
      value: mySkills.length,
      icon: "bi bi-book-half",
      color: "orange",
    },
    {
      title: "Requests",
      value: pendingRequestCount,
      icon: "bi bi-arrow-left-right",
      color: "blue",
    },
    {
      title: "Connections",
      value: connections.length,
      icon: "bi bi-people-fill",
      color: "green",
    },
  ];

  return (
    <DashboardPageLayout title="Dashboard">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <div className="dashboard-welcome-row">
            <section className="welcome-section">
              <h2>
                {(content.dashboard_welcome_heading ?? "Welcome back, {name}!")
                  .replace("{name}", currentUser?.name || "User")}
              </h2>
              <p>
                {content.dashboard_welcome_description ??
                  "Keep learning, keep sharing!"}
              </p>
            </section>

            <div className="dashboard-search">
              <i className="bi bi-search"></i>
              <input type="text" placeholder="Search skills..." />
            </div>
          </div>


          <section className="dashboard-stats">
            {stats.map((item) => {
              const content = (
                <>
                  <div className={`stat-icon ${item.color}`}>
                    <i className={item.icon}></i>
                  </div>
                  <div className="stat-info">
                    <p>{item.title}</p>
                    <h3>{item.value}</h3>
                  </div>
                </>
              );

              return item.title === "My Skills" ? (
                <Link
                  className="stat-card stat-card-link"
                  key={item.title}
                  to="/my-skills"
                >
                  {content}
                </Link>
              ) : item.title === "Connections" ? (
                <button
                  className="stat-card stat-card-button"
                  key={item.title}
                  type="button"
                  onClick={toggleConnections}
                  aria-expanded={showConnections}
                  aria-controls="my-connections-panel"
                >
                  {content}
                </button>
              ) : (
                <div className="stat-card" key={item.title}>
                  {content}
                </div>
              );
            })}
          </section>

          {showConnections && (
            <section
              className="dashboard-panel mb-4"
              id="my-connections-panel"
            >
              <div className="panel-header">
                <h5>My Connections</h5>
                <span>{connections.length} Connections</span>
              </div>

              {connections.length > 0 ? (
                <div className="row g-3">
                  {connections.map((connection) => (
                    <div
                      className="col-md-6 col-lg-4"
                      key={
                        connection.id ||
                        connection.email ||
                        connection.name
                      }
                    >
                      <div className="border rounded p-3 h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <i className="bi bi-person-circle fs-4"></i>
                          <div>
                            <h6 className="mb-0">
                              {connection.name || "SkillSwap Member"}
                            </h6>
                            {connection.email && (
                              <small>{connection.email}</small>
                            )}
                          </div>
                        </div>
                        <small>
                          Connected through: {connection.skills.join(", ")}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mb-0">No connections yet.</p>
              )}
            </section>
          )}

    </DashboardPageLayout>
  );
}

export default Dashboard;
