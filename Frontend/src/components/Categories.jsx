function Categories() {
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
    <section className="popular-section container" id="categories">
      {/* Heading */}
      <div className="popular-heading">
        <span className="heading-line"></span>

        <h2>Popular Categories</h2>

        <span className="heading-line"></span>
      </div>

      {/* Subtitle */}
      <p className="popular-subtitle">
        Explore skills across various categories
      </p>

      {/* Category Cards */}
      <div className="row category-row">
        {categories.map((item, index) => (
          <div className="col category-col" key={index}>
            <div className="category-card">
              <div className={`category-icon ${item.color}`}>
                <i className={`bi ${item.icon}`}></i>
              </div>

              <p>{item.name}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Categories;
