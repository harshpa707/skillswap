
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";
import "./Admin.css";

function AdminDashboard() {
  const content = useSiteContent();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get("/admin/dashboard");
        setStats(data.stats);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: "Total Users",
      value: stats?.totalUsers,
      icon: "bi-people",
      color: "blue",
      to: "/admin/users",
    },
    {
      title: "Total Students",
      value: stats?.totalStudents,
      icon: "bi-mortarboard",
      color: "purple",
      to: "/admin/students",
    },
    {
      title: "Total Teachers",
      value: stats?.totalTeachers,
      icon: "bi-person-workspace",
      color: "orange",
      to: "/admin/teachers",
    },
    {
      title: "Total Requests",
      value: stats?.totalRequests,
      icon: "bi-arrow-left-right",
      color: "green",
      to: "/admin/requests",
    },
    {
      title: "Pending Requests",
      value: stats?.pendingRequests,
      icon: "bi-clock-history",
      color: "yellow",
      to: "/admin/requests?status=Pending",
    },
    {
      title: "Blocked Users",
      value: stats?.blockedUsers,
      icon: "bi-person-lock",
      color: "red",
      to: "/admin/users?blocked=true",
    },
  ];

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner-border text-warning" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h2>{content.admin_dashboard_title ?? "Dashboard Overview"}</h2>
          <p>
            {content.admin_dashboard_description ??
              "Welcome to your SkillSwap administration panel."}
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {stats && (
        <>
          <div className="admin-stats-grid">
            {cards.map((card) => (
              <Link
                className="admin-stat-card"
                key={card.title}
                to={card.to}
                aria-label={`View ${card.title.toLowerCase()}`}
              >
                <div className={`admin-stat-icon ${card.color}`}>
                  <i className={`bi ${card.icon}`} />
                </div>

                <div>
                  <p>{card.title}</p>
                  <h3>{card.value ?? 0}</h3>
                </div>
              </Link>
            ))}
          </div>

          <div className="admin-dashboard-grid">
            <div className="admin-panel-card">
              <h4>Request Overview</h4>

              <div className="admin-overview-row">
                <span>Accepted Requests</span>
                <strong>{stats.acceptedRequests}</strong>
              </div>

              <div className="admin-overview-row">
                <span>Pending Requests</span>
                <strong>{stats.pendingRequests}</strong>
              </div>

              <div className="admin-overview-row">
                <span>Rejected Requests</span>
                <strong>{stats.rejectedRequests}</strong>
              </div>
            </div>

            <div className="admin-panel-card">
              <h4>Platform Summary</h4>

              <div className="admin-overview-row">
                <span>Registered Users</span>
                <strong>{stats.totalUsers}</strong>
              </div>

              <div className="admin-overview-row">
                <span>Students</span>
                <strong>{stats.totalStudents}</strong>
              </div>

              <div className="admin-overview-row">
                <span>Teachers</span>
                <strong>{stats.totalTeachers}</strong>
              </div>

              <div className="admin-overview-row">
                <span>Blocked Accounts</span>
                <strong>{stats.blockedUsers}</strong>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
