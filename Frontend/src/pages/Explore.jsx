
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar_section from "../components/Navbar_section";
import ExploreSidebar from "../components/ExploreSidebar";
import {
  findSkillRequest,
  hasAcceptedRequest,
  matchesRequestAccount,
  readCurrentUser,
  readSkillRequests,
  saveSkillRequest,
} from "../utils/skillRequests";

const categoryMap = {
  all: "All Categories",
  programming: "Programming",
  design: "Design",
  marketing: "Marketing",
  business: "Business",
  photography: "Photography",
  music: "Music",
  language: "Language",
  others: "Others",
};

const communityCategoryKeywords = {
  programming: [
    "programming",
    "software",
    "coding",
    "developer",
    "development",
    "react",
    "javascript",
    "typescript",
    "node",
    "mern",
    "mean",
    "python",
    "java",
    "c++",
    "c#",
    ".net",
    "php",
    "ruby",
    "golang",
    "rust",
    "html",
    "css",
    "sql",
    "mongodb",
    "database",
    "frontend",
    "backend",
    "full stack",
    "web",
    "app development",
  ],
  design: ["design", "ui/ux", "figma", "photoshop", "illustrator", "canva"],
  marketing: ["marketing", "seo", "social media", "advertising"],
  business: ["business", "entrepreneurship", "strategy", "finance", "management"],
  photography: ["photography", "photographer", "video editing", "premiere"],
  music: ["music", "guitar", "piano", "singing", "vocals"],
  language: ["language", "english", "spanish", "french", "german"],
};

function getUserSkills(user) {
  return typeof user.skills === "string"
    ? user.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
    : [];
}

function skillMatchesCategory(skill, user, category) {
  const categoryKey = category.toLowerCase();

  if (typeof user.category === "string") {
    const userCategory = user.category.toLowerCase();
    if (userCategory === categoryKey) return true;
    if (categoryKey === "others") return false;
  }

  const normalizedSkill = skill.toLowerCase();
  if (categoryKey === "others") {
    return !Object.values(communityCategoryKeywords)
      .flat()
      .some((keyword) => normalizedSkill.includes(keyword));
  }

  const keywords = communityCategoryKeywords[categoryKey];
  if (!keywords) return true;

  return keywords.some((keyword) => normalizedSkill.includes(keyword));
}

function Explore() {
  const { category = "all" } = useParams();
  const navigate = useNavigate();

  const activeCategory =
    categoryMap[category] || "All Categories";

  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [communityUsers, setCommunityUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(readCurrentUser);
  const [skillRequests, setSkillRequests] = useState(readSkillRequests);

  const itemsPerPage = 6;

  // Load community users
  useEffect(() => {
    const loadUsers = () => {
      try {
        const savedUsers = JSON.parse(
          localStorage.getItem("users") || "[]"
        );

        const storedCurrentUser = JSON.parse(
          localStorage.getItem("currentUser") || "null"
        );

        const currentUser =
          storedCurrentUser &&
          typeof storedCurrentUser === "object" &&
          !Array.isArray(storedCurrentUser)
            ? storedCurrentUser
            : null;

        setCurrentUser(currentUser);

        const allUsers = Array.isArray(savedUsers)
          ? savedUsers.filter(
              (user) =>
                user &&
                typeof user === "object" &&
                !Array.isArray(user)
            )
          : [];

        const matchesCurrentUser = (user) => {
          if (!currentUser) return false;

          const userEmail =
            typeof user.email === "string"
              ? user.email.trim().toLowerCase()
              : "";

          const currentEmail =
            typeof currentUser.email === "string"
              ? currentUser.email.trim().toLowerCase()
              : "";

          const sameId =
            currentUser.id != null &&
            user.id != null &&
            user.id === currentUser.id;

          return sameId || Boolean(
            userEmail && userEmail === currentEmail
          );
        };

        const hasCurrentUser = allUsers.some(matchesCurrentUser);

        const usersToUpdate =
          currentUser && !hasCurrentUser
            ? [...allUsers, currentUser]
            : allUsers;

        const updatedUsers = usersToUpdate.map((user) =>
          matchesCurrentUser(user)
            ? { ...user, ...currentUser }
            : user
        );

        const filteredUsers = updatedUsers.filter(
          (user) =>
            !matchesCurrentUser(user) &&
            ((typeof user.name === "string" && user.name.trim()) ||
              (typeof user.email === "string" && user.email.trim()))
        );

        setCommunityUsers(filteredUsers);
      } catch (error) {
        console.error("Unable to load users:", error);
        setCommunityUsers([]);
      }
    };

    loadUsers();

    window.addEventListener("storage", loadUsers);
    window.addEventListener("authChange", loadUsers);

    return () => {
      window.removeEventListener("storage", loadUsers);
      window.removeEventListener("authChange", loadUsers);
    };
  }, []);

  useEffect(() => {
    const refreshRequests = () => setSkillRequests(readSkillRequests());

    window.addEventListener("storage", refreshRequests);
    window.addEventListener("skillRequestsChange", refreshRequests);

    return () => {
      window.removeEventListener("storage", refreshRequests);
      window.removeEventListener("skillRequestsChange", refreshRequests);
    };
  }, []);

  // Reset pagination when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [category]);

  // Favorite toggle
  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // Skill filtering
  const filteredSkills = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return communityUsers.flatMap((user, index) => {
      const userSkills = getUserSkills(user);
      const matchingSkills =
        activeCategory === "All Categories"
          ? userSkills
          : userSkills.filter((skill) =>
              skillMatchesCategory(skill, user, activeCategory)
            );

      if (matchingSkills.length === 0) return [];

      const hasAcceptedConnection = hasAcceptedRequest(
        skillRequests,
        currentUser,
        {
          id: user.id ?? null,
          email: user.email ?? "",
        }
      );

      if (hasAcceptedConnection) return [];

      const teacher =
        user.name || user.email || "SkillSwap Member";
      const matchesSearch =
        !keyword ||
        [teacher, user.bio, ...userSkills].some(
          (value) =>
            typeof value === "string" &&
            value.toLowerCase().includes(keyword)
        );

      if (!matchesSearch) return [];

      return [
        {
          id: user.id ?? user.email ?? `${teacher}-${index}`,
          name: matchingSkills[0],
          teacher,
          teacherId: user.id ?? null,
          teacherEmail: user.email ?? "",
          image:
            typeof user.profileImage === "string"
              ? user.profileImage
              : "",
          profile:
            typeof user.profileImage === "string"
              ? user.profileImage
              : "",
          description:
            typeof user.bio === "string" && user.bio.trim()
              ? user.bio
              : "No bio added yet.",
          category:
            typeof user.category === "string" ? user.category : "",
          tags: userSkills,
        },
      ];
    });
  }, [activeCategory, communityUsers, currentUser, search, skillRequests]);

  // Pagination
  const totalPages = Math.ceil(
    filteredSkills.length / itemsPerPage
  );

  const currentSkills = filteredSkills.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const sendRequest = (skill) => {
    const sender = readCurrentUser();

    if (localStorage.getItem("isLoggedIn") !== "true" || !sender?.email) {
      alert("Please log in before sending a skill request.");
      navigate("/login");
      return;
    }

    const recipient = {
      id: skill.teacherId,
      email: skill.teacherEmail,
      name: skill.teacher,
    };

    if (!recipient.email) {
      alert("This member does not have a contact email saved.");
      return;
    }

    if (matchesRequestAccount(sender, recipient)) {
      alert("You cannot send a request to your own profile.");
      return;
    }

    try {
      saveSkillRequest({ sender, recipient, skill: skill.name });
      window.dispatchEvent(new Event("skillRequestsChange"));
    } catch (error) {
      console.error("Unable to send skill request:", error);
      alert("Your request could not be sent. Please try again.");
    }
  };

  return (
    <>
      <Navbar_section />

      <div className="explore-page">

        {/* Banner */}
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

        {/* Main Layout */}
        <div className="explore-layout">

          {/* Sidebar */}
          <ExploreSidebar />

          {/* Main Content */}
          <main className="explore-main">

            {/* Search */}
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

            {/* Category Heading */}
            <div className="category-page-heading">
              <h3>{activeCategory}</h3>
              <p>
                Explore and learn new skills with our community.
              </p>
            </div>

            {/* Skill Cards */}
            <div className="skills-grid">

              {currentSkills.length > 0 ? (
                currentSkills.map((skill) => {
                  const request = findSkillRequest(
                    skillRequests,
                    currentUser,
                    {
                      id: skill.teacherId,
                      email: skill.teacherEmail,
                    },
                    skill.name
                  );
                  const requestStatus = request?.status;
                  const isRequestInProgress =
                    requestStatus === "Pending" ||
                    requestStatus === "Accepted";

                  return (
                  <div className="skill-card" key={skill.id}>

                    <div
                      className="skill-image"
                      style={
                        skill.image
                          ? undefined
                          : {
                              display: "grid",
                              placeItems: "center",
                              backgroundColor: "#f0f3f8",
                            }
                      }
                    >
                      {skill.image ? (
                        <img src={skill.image} alt={skill.name} />
                      ) : (
                        <i
                          className="bi bi-person-circle"
                          aria-hidden="true"
                          style={{ color: "#75839a", fontSize: "48px" }}
                        ></i>
                      )}

                      <button
                        className={`favorite-btn ${
                          favorites.includes(skill.id)
                            ? "favorited"
                            : ""
                        }`}
                        onClick={() => toggleFavorite(skill.id)}
                        aria-label="Toggle favorite"
                        aria-pressed={favorites.includes(skill.id)}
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

                    <div className="skill-card-body">

                      <div className="teacher-row">
                        <div className="teacher-info">
                          {skill.profile && (
                            <img src={skill.profile} alt="" />
                          )}

                          <strong>{skill.teacher}</strong>
                        </div>

                        <span className="community-member-status">
                          Member
                        </span>
                      </div>

                      <h5>{skill.name}</h5>

                      <p className="skill-description">
                        {skill.description}
                      </p>

                      <div className="skill-tags">
                        {skill.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>

                      <div className="skill-card-footer">
                        <button
                          disabled={isRequestInProgress}
                          onClick={() => sendRequest(skill)}
                        >
                          <i
                            className={`bi ${
                              requestStatus === "Pending"
                                ? "bi-hourglass-split"
                                : requestStatus === "Accepted"
                                  ? "bi-check-circle"
                                  : "bi-arrow-left-right"
                            }`}
                          ></i>
                          {requestStatus === "Pending"
                            ? "Pending"
                            : requestStatus === "Accepted"
                              ? "Accepted"
                              : requestStatus === "Rejected"
                                ? "Send Again"
                                : "Send Request"}
                        </button>
                      </div>

                    </div>
                  </div>
                  );
                })
              ) : (
                <div className="no-skills">
                  <i className="bi bi-search"></i>

                  <h4>No Skills Found</h4>

                  <p>
                    Try changing your search or filters.
                  </p>

                  <button
                    onClick={() => {
                      setSearch("");
                    }}
                  >
                    Clear Search
                  </button>
                </div>
              )}

            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="explore-pagination">

                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => prev - 1)
                  }
                >
                  <i className="bi bi-chevron-left"></i>
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    key={page}
                    className={
                      currentPage === page ? "active" : ""
                    }
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((prev) => prev + 1)
                  }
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
