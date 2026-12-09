import { Link } from "react-router-dom";
import { useSiteContent } from "../content/siteContentState";

function Categories({ studentMode = false }) {
  const content = useSiteContent();
  const categories = [
    {
      name: "Programming",
      icon: "bi-code-square",
      color: "orange",
    },
    {
      name: "Design",
      icon: "bi-palette-fill",
      color: "blue",
    },
    {
      name: "Marketing",
      icon: "bi-megaphone-fill",
      color: "green",
    },
    {
      name: "Business",
      icon: "bi-briefcase-fill",
      color: "purple",
    },
    {
      name: "Photography",
      icon: "bi-camera-fill",
      color: "orange",
    },
    {
      name: "Music",
      icon: "bi-music-note-beamed",
      color: "blue",
    },
    {
      name: "Language",
      icon: "bi-globe",
      color: "green",
    },
    {
      name: "Others",
      icon: "bi-grid-fill",
      color: "purple",
    },
  ];

  return (
    <section
      className={`popular-section${
        studentMode ? " student-categories" : " container"
      }`}
      id="categories"
    >
      {/* Heading */}
      {studentMode ? (
        <div className="student-section-heading">
          <h2>{content.home_categories_heading ?? "Popular Categories"}</h2>
          <Link to="/explore/all">
            View All <i className="bi bi-arrow-right"></i>
          </Link>
        </div>
      ) : (
        <div className="popular-heading">
          <span className="heading-line"></span>
          <h2>{content.home_categories_heading ?? "Popular Categories"}</h2>
          <span className="heading-line"></span>
        </div>
      )}

      {/* Subtitle */}
      {!studentMode && (
        <p className="popular-subtitle">
          {content.home_categories_description ??
            "Explore skills across various categories"}
        </p>
      )}

      {/* Category Cards */}
      <div
        className={studentMode ? "student-category-grid" : "row category-row"}
      >
        {categories.map((item) => {
          const category = item.name.toLowerCase();

          return (
            studentMode ? (
              <Link
                className="category-card student-category-card"
                key={item.name}
                to={`/explore/${category}`}
              >
                <div className={`category-icon ${item.color}`}>
                  <i className={`bi ${item.icon}`}></i>
                </div>
                <p>{item.name}</p>
              </Link>
            ) : (
              <div className="col category-col" key={item.name}>
                <Link
                  className="category-card category-card-link"
                  to={`/explore/${category}`}
                >
                  <div className={`category-icon ${item.color}`}>
                    <i className={`bi ${item.icon}`}></i>
                  </div>
                  <p>{item.name}</p>
                </Link>
              </div>
            )
          );
        })}
      </div>
    </section>
  );
}

export default Categories;
