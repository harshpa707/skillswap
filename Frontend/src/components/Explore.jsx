import { useMemo, useState } from "react";
import Navbar_section from "./Navbar_section";

const categories = [
  { name: "All Categories", icon: "bi-grid-fill", count: 120 },
  { name: "Programming", icon: "bi-code-slash", count: 32 },
  { name: "Design", icon: "bi-palette-fill", count: 18 },
  { name: "Marketing", icon: "bi-megaphone-fill", count: 16 },
  { name: "Business", icon: "bi-briefcase-fill", count: 14 },
  { name: "Photography", icon: "bi-camera-fill", count: 12 },
  { name: "Music", icon: "bi-music-note-beamed", count: 10 },
  { name: "Language", icon: "bi-globe", count: 8 },
  { name: "Others", icon: "bi-three-dots", count: 20 },
];

const skillsData = [
  {
    id: 1,
    name: "React Development",
    teacher: "Rohit Sharma",
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=700",
    profile: "https://randomuser.me/api/portraits/men/32.jpg",
    description: "I can teach React.js and help you build modern web apps.",
    category: "Programming",
    level: "Intermediate",
    rating: 4.8,
    reviews: 120,
    tags: ["React", "JavaScript", "Frontend"],
    type: "Popular",
    date: 6,
  },
  {
    id: 2,
    name: "Python Programming",
    teacher: "Sneha Verma",
    image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=700",
    profile: "https://randomuser.me/api/portraits/women/44.jpg",
    description: "Learn Python from basics to advanced.",
    category: "Programming",
    level: "Beginner",
    rating: 4.7,
    reviews: 95,
    tags: ["Python", "Data Science", "ML"],
    type: "Trending",
    date: 5,
  },
  {
    id: 3,
    name: "UI/UX Design",
    teacher: "Aman Singh",
    image: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=700",
    profile: "https://randomuser.me/api/portraits/men/45.jpg",
    description: "Learn Figma and UI/UX Design concepts.",
    category: "Design",
    level: "Intermediate",
    rating: 4.9,
    reviews: 140,
    tags: ["Figma", "Design", "Prototyping"],
    type: "Popular",
    date: 4,
  },
  {
    id: 4,
    name: "Video Editing",
    teacher: "Priya Patel",
    image: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=700",
    profile: "https://randomuser.me/api/portraits/women/68.jpg",
    description: "I can teach video editing in Premiere Pro.",
    category: "Photography",
    level: "Advanced",
    rating: 4.6,
    reviews: 80,
    tags: ["Premiere Pro", "Editing", "Content Creation"],
    type: "Trending",
    date: 3,
  },
  {
    id: 5,
    name: "Digital Marketing",
    teacher: "Ankit Yadav",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=700",
    profile: "https://randomuser.me/api/portraits/men/52.jpg",
    description: "Learn SEO, Social Media Marketing & more.",
    category: "Marketing",
    level: "Beginner",
    rating: 4.7,
    reviews: 110,
    tags: ["SEO", "Social Media", "Growth"],
    type: "Popular",
    date: 2,
  },
  {
    id: 6,
    name: "Guitar Lessons",
    teacher: "Neha Gupta",
    image: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=700",
    profile: "https://randomuser.me/api/portraits/women/65.jpg",
    description: "Start your guitar journey with me.",
    category: "Music",
    level: "Beginner",
    rating: 4.8,
    reviews: 72,
    tags: ["Guitar", "Music", "Beginner"],
    type: "Trending",
    date: 1,
  },
  {
    id: 7,
    name: "Business Strategy",
    teacher: "Vikas Mehta",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=700",
    profile: "https://randomuser.me/api/portraits/men/60.jpg",
    description: "Learn business planning and management.",
    category: "Business",
    level: "Advanced",
    rating: 4.5,
    reviews: 65,
    tags: ["Business", "Strategy", "Planning"],
    type: "Popular",
    date: 7,
  },
  {
    id: 8,
    name: "English Speaking",
    teacher: "Riya Sharma",
    image: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=700",
    profile: "https://randomuser.me/api/portraits/women/22.jpg",
    description: "Improve your English speaking and communication.",
    category: "Language",
    level: "Beginner",
    rating: 4.9,
    reviews: 150,
    tags: ["English", "Speaking", "Communication"],
    type: "Trending",
    date: 8,
  },
  {
    id: 9,
    name: "Graphic Designing",
    teacher: "Karan Verma",
    image: "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=700",
    profile: "https://randomuser.me/api/portraits/men/76.jpg",
    description: "Learn creative graphic design techniques.",
    category: "Design",
    level: "Intermediate",
    rating: 4.6,
    reviews: 88,
    tags: ["Photoshop", "Illustrator", "Creative"],
    type: "Popular",
    date: 9,
  },
];

function Explore() {
  const [activeCategory, setActiveCategory] = useState("All Categories");
  const [activeTab, setActiveTab] = useState("Popular");
  const [search, setSearch] = useState("");
  const [levels, setLevels] = useState([]);
  const [sortBy, setSortBy] = useState("popular");
  const [favorites, setFavorites] = useState([]);
  const [view, setView] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 6;

  // Skill level checkbox
  const handleLevelChange = (level) => {
    setLevels((prev) =>
      prev.includes(level)
        ? prev.filter((item) => item !== level)
        : [...prev, level],
    );

    setCurrentPage(1);
  };

  // Favorite toggle
  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Filtering and sorting
  const filteredSkills = useMemo(() => {
    let result = [...skillsData];

    if (activeCategory !== "All Categories") {
      result = result.filter((skill) => skill.category === activeCategory);
    }

    if (activeTab !== "Popular") {
      if (activeTab === "Top Rated") {
        result = result.filter((skill) => skill.rating >= 4.8);
      } else if (activeTab === "Recently Added") {
        result.sort((a, b) => b.date - a.date);
      } else {
        result = result.filter((skill) => skill.type === activeTab);
      }
    }

    if (levels.length > 0) {
      result = result.filter((skill) => levels.includes(skill.level));
    }

    if (search.trim()) {
      const keyword = search.toLowerCase();

      result = result.filter(
        (skill) =>
          skill.name.toLowerCase().includes(keyword) ||
          skill.teacher.toLowerCase().includes(keyword) ||
          skill.category.toLowerCase().includes(keyword) ||
          skill.tags.some((tag) => tag.toLowerCase().includes(keyword)),
      );
    }

    if (sortBy === "newest") {
      result.sort((a, b) => b.date - a.date);
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "popular") {
      result.sort((a, b) => b.reviews - a.reviews);
    }

    return result;
  }, [activeCategory, activeTab, levels, search, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredSkills.length / itemsPerPage);

  const currentSkills = filteredSkills.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleCategory = (category) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  const handleTab = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  // Send request
  const sendRequest = (skill) => {
    alert(`Skill exchange request sent to ${skill.teacher} for ${skill.name}!`);
  };

  return (
    <>
      {/* Home Page Same Navbar */}
      <Navbar_section />

      {/* Explore Page */}
      <div className="explore-page">
        {/* Explore Banner */}
        <section className="explore-banner">
          <div className="banner-content">
            <h1>
              Explore <span>Skills</span>
            </h1>

            <p>
              Find amazing skill exchange opportunities and
              <br />
              connect with learners & teachers.
            </p>
          </div>

          <div className="banner-decoration">
            <i className="bi bi-code-slash"></i>
            <i className="bi bi-filetype-py"></i>
            <i className="bi bi-palette-fill"></i>
            <i className="bi bi-play-fill"></i>
            <i className="bi bi-bar-chart-fill"></i>
          </div>

          <div className="banner-circle"></div>
        </section>

        {/* Main Explore Layout */}
        <div className="explore-layout">
          {/* Sidebar */}
          <aside className="explore-sidebar">
            <div className="sidebar-heading">
              <i className="bi bi-grid-fill"></i>
              <h5>Categories</h5>
            </div>

            <div className="category-list">
              {categories.map((category) => (
                <button
                  key={category.name}
                  className={`category-item ${
                    activeCategory === category.name ? "active" : ""
                  }`}
                  onClick={() => handleCategory(category.name)}
                >
                  <span>
                    <i className={`bi ${category.icon}`}></i>
                    {category.name}
                  </span>

                  <small>{category.count}</small>
                </button>
              ))}
            </div>

            <div className="sidebar-divider"></div>

            {/* Skill Level */}
            <div className="filter-heading">
              <i className="bi bi-bar-chart-fill"></i>
              <h6>Skill Level</h6>
            </div>

            <div className="level-options">
              {["Beginner", "Intermediate", "Advanced"].map((level) => (
                <label key={level} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={levels.includes(level)}
                    onChange={() => handleLevelChange(level)}
                  />

                  <span>{level}</span>
                </label>
              ))}
            </div>

            <div className="sidebar-divider"></div>

            {/* Sort By */}
            <div className="filter-heading">
              <i className="bi bi-sliders"></i>
              <h6>Sort By</h6>
            </div>

            <div className="sort-options">
              <label>
                <input
                  type="radio"
                  name="sort"
                  checked={sortBy === "popular"}
                  onChange={() => {
                    setSortBy("popular");
                    setCurrentPage(1);
                  }}
                />
                Most Popular
              </label>

              <label>
                <input
                  type="radio"
                  name="sort"
                  checked={sortBy === "newest"}
                  onChange={() => {
                    setSortBy("newest");
                    setCurrentPage(1);
                  }}
                />
                Newest First
              </label>

              <label>
                <input
                  type="radio"
                  name="sort"
                  checked={sortBy === "rating"}
                  onChange={() => {
                    setSortBy("rating");
                    setCurrentPage(1);
                  }}
                />
                Highest Rated
              </label>
            </div>

            <button
              className="clear-filters"
              onClick={() => {
                setActiveCategory("All Categories");
                setLevels([]);
                setSortBy("popular");
                setActiveTab("Popular");
                setSearch("");
                setCurrentPage(1);
              }}
            >
              Clear All Filters
            </button>
          </aside>

          {/* Right Content */}
          <main className="explore-main">
            {/* Search Bar */}
            <div className="explore-search">
              <i className="bi bi-search"></i>

              <input
                type="text"
                placeholder="Search skills, users..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />

              {search && (
                <button onClick={() => setSearch("")}>
                  <i className="bi bi-x-circle"></i>
                </button>
              )}
            </div>

            {/* Tabs and View Buttons */}
            <div className="explore-toolbar">
              <div className="explore-tabs">
                {[
                  { name: "Popular", icon: "bi-star-fill" },
                  { name: "Trending", icon: "bi-fire" },
                  { name: "Recently Added", icon: "bi-clock" },
                  { name: "Top Rated", icon: "bi-trophy" },
                ].map((tab) => (
                  <button
                    key={tab.name}
                    className={`explore-tab ${
                      activeTab === tab.name ? "active" : ""
                    }`}
                    onClick={() => handleTab(tab.name)}
                  >
                    <i className={`bi ${tab.icon}`}></i>
                    {tab.name}
                  </button>
                ))}
              </div>

              <div className="view-buttons">
                <button
                  className={view === "grid" ? "active" : ""}
                  onClick={() => setView("grid")}
                  title="Grid View"
                >
                  <i className="bi bi-grid-fill"></i>
                </button>

                <button
                  className={view === "list" ? "active" : ""}
                  onClick={() => setView("list")}
                  title="List View"
                >
                  <i className="bi bi-list-ul"></i>
                </button>
              </div>
            </div>

            {/* Results Count */}
            <div className="explore-results">
              <p>
                Showing <strong>{currentSkills.length}</strong> of{" "}
                <strong>{filteredSkills.length}</strong> skills
              </p>
            </div>

            {/* Skill Cards */}
            <div
              className={`skills-grid ${view === "list" ? "list-view" : ""}`}
            >
              {currentSkills.length > 0 ? (
                currentSkills.map((skill) => (
                  <div className="skill-card" key={skill.id}>
                    {/* Card Image */}
                    <div className="skill-image">
                      <img src={skill.image} alt={skill.name} />

                      <span className="available-badge">
                        <span></span>
                        Available
                      </span>

                      <button
                        className={`favorite-btn ${
                          favorites.includes(skill.id) ? "favorited" : ""
                        }`}
                        onClick={() => toggleFavorite(skill.id)}
                        aria-label="Toggle favorite"
                      >
                        <i
                          className={
                            favorites.includes(skill.id)
                              ? "bi bi-heart-fill"
                              : "bi bi-heart"
                          }
                        ></i>
                      </button>
                    </div>

                    {/* Card Body */}
                    <div className="skill-card-body">
                      <div className="teacher-row">
                        <div className="teacher-info">
                          <img src={skill.profile} alt={skill.teacher} />

                          <strong>{skill.teacher}</strong>
                        </div>

                        <div className="skill-rating">
                          <i className="bi bi-star-fill"></i>

                          <span>
                            {skill.rating} ({skill.reviews})
                          </span>
                        </div>
                      </div>

                      <h5>{skill.name}</h5>

                      <p className="skill-description">{skill.description}</p>

                      <div className="skill-tags">
                        {skill.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>

                      <div className="skill-card-footer">
                        <button onClick={() => sendRequest(skill)}>
                          <i className="bi bi-arrow-left-right"></i>
                          Send Request
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-skills">
                  <i className="bi bi-search"></i>

                  <h4>No Skills Found</h4>

                  <p>Try changing your search or filters.</p>

                  <button
                    onClick={() => {
                      setActiveCategory("All Categories");
                      setLevels([]);
                      setSearch("");
                      setActiveTab("Popular");
                      setSortBy("popular");
                      setCurrentPage(1);
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="explore-pagination">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                >
                  <i className="bi bi-chevron-left"></i>
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    className={currentPage === page ? "active" : ""}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                >
                  <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}

export default Explore;
