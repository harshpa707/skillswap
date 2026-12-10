
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar_section from "../components/Navbar_section";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";
import {
  findSkillRequest,
  hasAcceptedRequest,
  matchesRequestAccount,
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
  const content = useSiteContent();
  const { category = "all" } = useParams();
  const navigate = useNavigate();

  const activeCategory =
    categoryMap[category] || "All Categories";

  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [communityUsers, setCommunityUsers] = useState([]);
  const [skillRequests, setSkillRequests] = useState([]);
  const [dataError, setDataError] = useState("");
  const [loadingData, setLoadingData] = useState(true);

  const itemsPerPage = 6;

  useEffect(() => {
    let ignore = false;
    const loadData = async () => {
      setLoadingData(true);
      try {
        const [usersResponse, requestsResponse] = await Promise.all([
          api.get("/users"),
          currentUser ? api.get("/requests") : Promise.resolve(null),
        ]);
        if (ignore) return;

        setCommunityUsers(
          usersResponse.data.users.filter(
            (user) => !matchesRequestAccount(user, currentUser)
          )
        );
        setSkillRequests(requestsResponse?.data.requests || []);
        setDataError("");
      } catch (error) {
        console.error("Unable to load Explore data:", error);
        if (!ignore) {
          setDataError(
            error.response?.data?.message || "Unable to load skills."
          );
        }
      } finally {
        if (!ignore) setLoadingData(false);
      }
    };

    loadData();
    return () => {
      ignore = true;
    };
  }, [currentUser]);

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
          role: user.role,
        }
      );

      if (hasAcceptedConnection) return [];

      const teacher = user.name || "SkillSwap Member";
      const matchingSearchSkills = keyword
        ? matchingSkills.filter((skill) =>
            skill.toLowerCase().includes(keyword)
          )
        : matchingSkills;
      const matchesTeacher =
        keyword && teacher.toLowerCase().includes(keyword);
      const matchesBio =
        keyword &&
        typeof user.bio === "string" &&
        user.bio.toLowerCase().includes(keyword);

      if (
        keyword &&
        !matchesTeacher &&
        !matchesBio &&
        matchingSearchSkills.length === 0
      ) {
        return [];
      }

      return [
        {
          id: user.id ?? user.email ?? `${teacher}-${index}`,
          name: matchingSearchSkills[0] || matchingSkills[0],
          teacher,
          teacherId: user.id ?? null,
          teacherRole: user.role,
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
    if (!currentUser) {
      alert("Please log in before sending a skill request.");
      navigate("/login");
      return;
    }

    if (matchesRequestAccount(currentUser, {
      id: skill.teacherId,
      role: skill.teacherRole,
    })) {
      alert("You cannot send a request to your own profile.");
      return;
    }

    api.post("/requests", {
      recipientId: skill.teacherId,
      recipientRole: skill.teacherRole,
      skill: skill.name,
    }).then(({ data }) => {
      setSkillRequests((requests) => [data.request, ...requests]);
    }).catch((error) => {
      console.error("Unable to send skill request:", error);
      alert(
        error.response?.data?.message ||
          "Your request could not be sent. Please try again."
      );
    });
  };

  const openProfile = (skill) => {
    if (!skill.teacherId || !skill.teacherRole) return;

    navigate(
      `/profile/${encodeURIComponent(skill.teacherRole)}/${encodeURIComponent(
        skill.teacherId
      )}`
    );
  };

  return (
    <>
      <Navbar_section />

      <div className="explore-page">

        {/* Banner */}
        <section
          className={`explore-banner ${
            content.explore_image ? "has-content-image" : ""
          }`}
          style={
            content.explore_image
              ? {
                  backgroundImage: `linear-gradient(120deg, rgba(6, 69, 121, 0.84), rgba(10, 102, 194, 0.5)), url("${content.explore_image}")`,
                }
              : undefined
          }
        >
          <div className="banner-content">
            <h1>
              {content.explore_title ?? (
                <>
                  Explore <span>Skills</span>
                </>
              )}
            </h1>

            <p>
              {content.explore_description ??
                "Find amazing skill exchange opportunities and connect with learners & teachers."}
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

          {/* Main Content */}
          <main className="explore-main">

            {/* Search */}
            <div className="explore-search">
              <i className="bi bi-search"></i>

              <input
                type="text"
                placeholder="Search by name or skill..."
                aria-label="Search by name or skill"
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

              {loadingData ? (
                <p className="no-skills">Loading skills...</p>
              ) : dataError ? (
                <p className="alert alert-danger" role="alert">{dataError}</p>
              ) : currentSkills.length > 0 ? (
                currentSkills.map((skill) => {
                  const request = findSkillRequest(
                    skillRequests,
                    currentUser,
                    {
                      id: skill.teacherId,
                      role: skill.teacherRole,
                    },
                    skill.name
                  );
                  const requestStatus = request?.status;
                  const isRequestInProgress =
                    requestStatus === "Pending" ||
                    requestStatus === "Accepted";

                  return (
                  <div
                    className="skill-card"
                    key={skill.id}
                    role="link"
                    tabIndex={0}
                    aria-label={`View ${skill.teacher}'s profile`}
                    onClick={() => openProfile(skill)}
                    onKeyDown={(event) => {
                      if (event.target !== event.currentTarget) return;

                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openProfile(skill);
                      }
                    }}
                  >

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
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleFavorite(skill.id);
                        }}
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
                          onClick={(event) => {
                            event.stopPropagation();
                            sendRequest(skill);
                          }}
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
