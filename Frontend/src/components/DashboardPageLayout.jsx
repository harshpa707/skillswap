
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { TfiAlignJustify } from "react-icons/tfi";

function DashboardPageLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: "bi bi-house-door-fill" },
    { name: "My Skills", path: "/my-skills", icon: "bi bi-patch-check" },
    { name: "Requests", path: "/requests", icon: "bi bi-envelope-paper" },
    { name: "Messages", path: "/messages", icon: "bi bi-chat-square-dots" },
    { name: "Profile", path: "/profile", icon: "bi bi-person" },
    { name: "Settings", path: "/settings", icon: "bi bi-gear" },
  ];

  return (
    <div className="dashboard-wrapper">
      {sidebarOpen && (
        <div
          className="dashboard-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <Link to="/dashboard" className="dashboard-logo">
          <span className="logo-icon">
            <i className="bi bi-arrow-left-right"></i>
          </span>
          <span>
            Skill<span>Swap</span>
          </span>
        </Link>

        <nav className="dashboard-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`dashboard-nav-link ${
                location.pathname === item.path ? "active" : ""
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              <i className={item.icon}></i>
              <span>{item.name}</span>

              {item.path === "/messages" && (
                <span className="nav-notification">2</span>
              )}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
            aria-expanded={sidebarOpen}
          >
            <TfiAlignJustify />
          </button>

          <h5>{title}</h5>

          <Link to="/profile" className="topbar-profile">
            <span>H</span>
          </Link>
        </header>

        <div className="dashboard-content">
          {children}
        </div>
      </main>
    </div>
  );
}

export default DashboardPageLayout;
