
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DashboardTopbar from "../components/DashboardTopbar";
import Navbar_section from "../components/Navbar_section";
import {
  getAcceptedConnections,
  getPendingRequestsForUser,
  readCurrentUser,
  readSkillRequests,
} from "../utils/skillRequests";

function Dashboard() {
  const [showConnections, setShowConnections] = useState(false);
  const [currentUser, setCurrentUser] = useState(readCurrentUser);
  const [requests, setRequests] = useState(readSkillRequests);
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
    const refreshRequests = () => {
      setCurrentUser(readCurrentUser());
      setRequests(readSkillRequests());
    };

    window.addEventListener("storage", refreshRequests);
    window.addEventListener("authChange", refreshRequests);
    window.addEventListener("skillRequestsChange", refreshRequests);

    return () => {
      window.removeEventListener("storage", refreshRequests);
      window.removeEventListener("authChange", refreshRequests);
      window.removeEventListener("skillRequestsChange", refreshRequests);
    };
  }, []);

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
    <>
      <Navbar_section />
      <div className="dashboard-wrapper">

      {/* Main Content */}
      <main className="dashboard-main container">

        {/* Top Navbar */}
        <DashboardTopbar />
 
        {/* Dashboard Content */}
        <div className="dashboard-content container">

          {/* Welcome */}
          <section className="welcome-section">
            <h2>
              Welcome back, {currentUser?.name || "User"}!
              <span> </span>
            </h2>

            <p>Keep learning, keep sharing!</p>
          </section>

          {/* Statistics Cards */}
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
                  onClick={() =>
                    setShowConnections((isVisible) => !isVisible)
                  }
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

        </div>
      </main>
      </div>
    </>
  );
}

export default Dashboard;
