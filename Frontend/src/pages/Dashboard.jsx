
import { useState } from "react";
import { Link } from "react-router-dom";
import { TfiAlignJustify } from "react-icons/tfi";
import { RiAccountCircleLine } from "react-icons/ri";

const skills = [
  {
    id: 1,
    name: "React",
    level: "Intermediate",
    icon: "bi bi-atom",
    color: "react",
  },
  {
    id: 2,
    name: "Python",
    level: "Beginner",
    icon: "bi bi-filetype-py",
    color: "python",
  },
  {
    id: 3,
    name: "JavaScript",
    level: "Advanced",
    icon: "bi bi-filetype-js",
    color: "javascript",
  },
];

const activities = [
  {
    id: 1,
    title: "You received a skill exchange request",
    time: "2h ago",
    icon: "bi bi-send-fill",
    color: "orange",
  },
  {
    id: 2,
    title: "You added React skill",
    time: "1 day ago",
    icon: "bi bi-plus-lg",
    color: "green",
  },
  {
    id: 3,
    title: "You completed a course",
    time: "2 days ago",
    icon: "bi bi-check-lg",
    color: "blue",
  },
];

// Get logged-in user
function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser") || "null");
  } catch {
    return null;
  }
}

function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState(2);
  const [mySkills, setMySkills] = useState(skills);

  const currentUser = getCurrentUser();

  // Delete skill
  const handleDeleteSkill = (id) => {
    setMySkills((prev) =>
      prev.filter((skill) => skill.id !== id)
    );
  };

  const stats = [
    {
      title: "My Skills",
      value: mySkills.length,
      icon: "bi bi-book-half",
      color: "orange",
    },
    {
      title: "Requests",
      value: 3,
      icon: "bi bi-arrow-left-right",
      color: "blue",
    },
    {
      title: "Connections",
      value: 12,
      icon: "bi bi-people-fill",
      color: "green",
    },
    {
      title: "Rating",
      value: "4.8",
      icon: "bi bi-star-fill",
      color: "purple",
    },
  ];

  return (
    <div className="dashboard-wrapper">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="dashboard-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >

        {/* Logo */}
        <Link
          to="/dashboard"
          className="dashboard-logo"
          onClick={() => setSidebarOpen(false)}
        >
          <span className="logo-icon">
            <i className="bi bi-arrow-left-right"></i>
          </span>

          <span>
            Skill<span>Swap</span>
          </span>
        </Link>

        {/* Sidebar Navigation */}
        <nav className="dashboard-nav">

          <Link
            to="/dashboard"
            className="dashboard-nav-link active"
            onClick={() => setSidebarOpen(false)}
          >
            <i className="bi bi-house-door-fill"></i>
            <span>Dashboard</span>
          </Link>

          <Link
            to="/my-skills"
            className="dashboard-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <i className="bi bi-patch-check"></i>
            <span>My Skills</span>
          </Link>

          <Link
            to="/requests"
            className="dashboard-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <i className="bi bi-envelope-paper"></i>
            <span>Requests</span>
          </Link>

          <Link
            to="/messages"
            className="dashboard-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <i className="bi bi-chat-square-dots"></i>
            <span>Messages</span>
            <span className="nav-notification">2</span>
          </Link>

          <Link
            to="/settings"
            className="dashboard-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <i className="bi bi-gear"></i>
            <span>Settings</span>
          </Link>

        </nav>

        {/* Bottom Sidebar Profile */}
        <Link
          to="/profile"
          className="sidebar-bottom-profile"
          onClick={() => setSidebarOpen(false)}
        >
          <RiAccountCircleLine className="sidebar-profile-icon" />

          <div className="sidebar-profile-info">
            <strong>
              {currentUser?.name || "User"}
            </strong>

            <small>
              {currentUser?.email || "No email"}
            </small>
          </div>
        </Link>

      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        {/* Top Navbar */}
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

          <div className="dashboard-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search skills..."
            />
          </div>

          <div className="topbar-actions">

            {/* Notifications */}
            <button
              type="button"
              className="notification-btn"
              onClick={() => setNotifications(0)}
              title="Notifications"
            >
              <i className="bi bi-bell"></i>

              {notifications > 0 && (
                <span>{notifications}</span>
              )}
            </button>

            {/* Explore Skills */}
            <Link
              to="/explore"
              className="topbar-add-btn"
              title="Explore skills"
            >
              <i className="bi bi-plus-lg"></i>
            </Link>

          </div>
        </header>

        {/* Dashboard Content */}
        <div className="dashboard-content">

          {/* Welcome */}
          <section className="welcome-section">
            <h2>
              Welcome back, {currentUser?.name || "User"}!
              <span> 👋</span>
            </h2>

            <p>Keep learning, keep sharing!</p>
          </section>

          {/* Statistics Cards */}
          <section className="dashboard-stats">

            {stats.map((item, index) => (
              <div className="stat-card" key={index}>

                <div className={`stat-icon ${item.color}`}>
                  <i className={item.icon}></i>
                </div>

                <div className="stat-info">
                  <p>{item.title}</p>
                  <h3>{item.value}</h3>
                </div>

              </div>
            ))}

          </section>

          {/* Dashboard Bottom Sections */}
          <section className="dashboard-bottom">

            {/* My Skills */}
            <div className="dashboard-panel skills-panel">

              <div className="panel-header">
                <h5>My Skills</h5>

                <Link to="/my-skills">
                  View All
                  <i className="bi bi-arrow-right"></i>
                </Link>
              </div>

              <div className="my-skills-grid">

                {mySkills.length > 0 ? (
                  mySkills.map((skill) => (
                    <div
                      className="my-skill-card"
                      key={skill.id}
                    >

                      <div className={`my-skill-icon ${skill.color}`}>
                        <i className={skill.icon}></i>
                      </div>

                      <h6>{skill.name}</h6>
                      <p>{skill.level}</p>

                      <div className="skill-card-actions">

                        <button
                          type="button"
                          onClick={() =>
                            alert(`Edit ${skill.name} skill`)
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-skill-btn"
                          onClick={() => handleDeleteSkill(skill.id)}
                          title="Delete skill"
                        >
                          <i className="bi bi-trash"></i>
                        </button>

                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-skills">
                    <i className="bi bi-book"></i>
                    <p>No skills added yet.</p>
                    <Link to="/explore">Explore Skills</Link>
                  </div>
                )}

              </div>

              <Link
                to="/explore"
                className="add-skill-link"
              >
                <i className="bi bi-plus-circle"></i>
                Add New Skill
              </Link>

            </div>

            {/* Recent Activity */}
            <div className="dashboard-panel activity-panel">

              <div className="panel-header">
                <h5>Recent Activity</h5>

                <Link to="/messages">
                  View All
                  <i className="bi bi-arrow-right"></i>
                </Link>
              </div>

              <div className="activity-list">

                {activities.map((activity) => (
                  <div
                    className="activity-item"
                    key={activity.id}
                  >

                    <div className={`activity-icon ${activity.color}`}>
                      <i className={activity.icon}></i>
                    </div>

                    <div className="activity-info">
                      <h6>{activity.title}</h6>
                      <p>{activity.time}</p>
                    </div>

                  </div>
                ))}

              </div>

            </div>

          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
