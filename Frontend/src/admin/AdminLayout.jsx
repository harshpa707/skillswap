
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";
import "./Admin.css";

function AdminLayout() {
  const content = useSiteContent();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/admin/logout");
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Admin logout failed:", error);
      alert("Unable to logout. Please try again.");
    }
  };

  const menuItems = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: "bi-grid",
    },
    {
      title: "All Users",
      path: "/admin/users",
      icon: "bi-people",
    },
    {
      title: "Students",
      path: "/admin/students",
      icon: "bi-mortarboard",
    },
    {
      title: "Teachers",
      path: "/admin/teachers",
      icon: "bi-person-workspace",
    },
    {
      title: "Skill Requests",
      path: "/admin/requests",
      icon: "bi-arrow-left-right",
    },
    {
      title: "Site Content",
      path: "/admin/content",
      icon: "bi-pencil-square",
    },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <i className="bi bi-shield-check" />
          </div>

          <div>
            <h4>SkillSwap</h4>
            <span>Admin Panel</span>
          </div>
        </div>

        <div className="admin-menu-heading">
          MAIN MENU
        </div>

        <nav className="admin-navigation">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `admin-nav-link ${isActive ? "active" : ""}`
              }
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <button
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-left" />
            Logout
          </button>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>Super Admin</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h5>{content.admin_topbar_title ?? "SkillSwap Management"}</h5>
            <span>{content.admin_topbar_description ?? "Manage your platform"}</span>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-online-dot" />
            <span>Admin Panel</span>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
