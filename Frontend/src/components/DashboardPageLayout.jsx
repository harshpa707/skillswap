
import { useState } from "react";
import Navbar_section from "./Navbar_section";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useSiteContent } from "../content/siteContentState";

function DashboardPageLayout({ title, children }) {
  const { user: currentUser } = useAuth();
  const content = useSiteContent();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const closeSidebar = () => setIsSidebarOpen(false);
  const pageContent = {
    "/dashboard": ["dashboard_title", "dashboard_image"],
    "/my-skills": ["my_skills_title", "my_skills_image"],
    "/requests": ["requests_title", "requests_image"],
    "/messages": ["messages_title", "messages_image"],
    "/settings": ["settings_title", "settings_image"],
    "/profile": ["profile_page_title", "profile_image"],
  }[location.pathname];
  const pageTitle = pageContent
    ? content[pageContent[0]] ?? title
    : title;
  const pageImage = pageContent ? content[pageContent[1]] : "";
  const navLabels = {
    "/dashboard": content.dashboard_title ?? "Dashboard",
    "/my-skills": content.my_skills_title ?? "My Skills",
    "/requests": content.requests_title ?? "Requests",
    "/messages": content.messages_title ?? "Messages",
    "/settings": content.settings_title ?? "Settings",
  };

  return (
    <>
      <Navbar_section />
      <div className="dashboard-wrapper">
        {isSidebarOpen && (
          <button
            type="button"
            className="dashboard-overlay"
            onClick={closeSidebar}
            aria-label="Close dashboard navigation"
          />
        )}
        <aside
          id="dashboardSidebar"
          className={`dashboard-sidebar${isSidebarOpen ? " sidebar-open" : ""}`}
          aria-label="Dashboard sidebar"
        >
          <Link className="dashboard-logo" to="/dashboard" onClick={closeSidebar}>
            <span className="logo-icon">
              <i className="bi bi-arrow-left-right"></i>
            </span>
            <span>Skill<span>Swap</span></span>
          </Link>

          <nav className="dashboard-nav">
            <NavLink
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? " active" : ""}`
              }
              to="/dashboard"
              onClick={closeSidebar}
              end
            >
              <i className="bi bi-grid-fill"></i>
              <span>{navLabels["/dashboard"]}</span>
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? " active" : ""}`
              }
              to="/my-skills"
              onClick={closeSidebar}
            >
              <i className="bi bi-book-half"></i>
              <span>{navLabels["/my-skills"]}</span>
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? " active" : ""}`
              }
              to="/availability"
              onClick={closeSidebar}
            >
              <i className="bi bi-calendar-week"></i>
              <span>My Availability</span>
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? " active" : ""}`
              }
              to="/sessions"
              onClick={closeSidebar}
            >
              <i className="bi bi-calendar-check"></i>
              <span>My Sessions</span>
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? " active" : ""}`
              }
              to="/requests"
              onClick={closeSidebar}
            >
              <i className="bi bi-arrow-left-right"></i>
              <span>{navLabels["/requests"]}</span>
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? " active" : ""}`
              }
              to="/dashboard#my-connections-panel"
              onClick={closeSidebar}
            >
              <i className="bi bi-people-fill"></i>
              <span>Connections</span>
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? " active" : ""}`
              }
              to="/messages"
              onClick={closeSidebar}
            >
              <i className="bi bi-chat-dots-fill"></i>
              <span>{navLabels["/messages"]}</span>
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? " active" : ""}`
              }
              to="/settings"
              onClick={closeSidebar}
            >
              <i className="bi bi-gear-fill"></i>
              <span>{navLabels["/settings"]}</span>
            </NavLink>
          </nav>

          <Link
            className="sidebar-bottom-profile"
            to="/profile"
            onClick={closeSidebar}
          >
            <i className="bi bi-person-circle sidebar-profile-icon"></i>
            <span className="sidebar-profile-info">
              <strong>{currentUser?.name || "My Profile"}</strong>
              <small>{currentUser?.email || "View profile"}</small>
            </span>
          </Link>
        </aside>

        <main className="dashboard-main container">
          <div className="dashboard-content container">
            <div
              className={`dashboard-page-heading ${
                pageImage ? "has-content-image" : ""
              }`}
              style={
                pageImage
                  ? {
                      backgroundImage: `linear-gradient(120deg, rgba(6, 69, 121, 0.84), rgba(10, 102, 194, 0.5)), url("${pageImage}")`,
                    }
                  : undefined
              }
            >
              <button
                type="button"
                className="dashboard-menu-toggle"
                onClick={() => setIsSidebarOpen((open) => !open)}
                aria-controls="dashboardSidebar"
                aria-expanded={isSidebarOpen}
                aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
              >
                <i className="bi bi-list" aria-hidden="true"></i>
              </button>
              <h5>{pageTitle}</h5>
            </div>
            {children}
          </div>
        </main>
      </div>
    </>
  );
}

export default DashboardPageLayout;
