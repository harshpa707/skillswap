
import { NavLink } from "react-router-dom";

const categories = [
  { name: "All Categories", slug: "all", icon: "bi-grid-fill", count: 120 },
  { name: "Programming", slug: "programming", icon: "bi-code-slash", count: 32 },
  { name: "Design", slug: "design", icon: "bi-palette-fill", count: 18 },
  { name: "Marketing", slug: "marketing", icon: "bi-megaphone-fill", count: 16 },
  { name: "Business", slug: "business", icon: "bi-briefcase-fill", count: 14 },
  { name: "Photography", slug: "photography", icon: "bi-camera-fill", count: 12 },
  { name: "Music", slug: "music", icon: "bi-music-note-beamed" },
  { name: "Language", slug: "language", icon: "bi-globe" },
  { name: "Others", slug: "others", icon: "bi-three-dots" },
];

function ExploreSidebar() {
  return (
    <aside className="explore-sidebar">
      <div className="sidebar-heading">
        <i className="bi bi-grid-fill"></i>
        <h5>Categories</h5>
      </div>

      <div className="category-list">
        {categories.map((category) => (
          <NavLink
            key={category.slug}
            to={`/category/${category.slug}`}
            className={({ isActive }) =>
              `category-item ${isActive ? "active" : ""}`
            }
          >
            <span>
              <i className={`bi ${category.icon}`}></i>
              {category.name}
            </span>

            {category.count != null && <small>{category.count}</small>}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}

export default ExploreSidebar;
