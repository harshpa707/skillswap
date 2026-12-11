
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import Navbar_section from "../components/Navbar_section";
import Footer from "../components/Footer";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";
import {
  findSkillRequest,
  getAcceptedConnections,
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
  if (Array.isArray(user?.skills)) {
    return user.skills
      .filter((skill) => typeof skill === "string")
      .map((skill) => skill.trim())
      .filter(Boolean);
  }

  return typeof user?.skills === "string"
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
  const [searchParams] = useSearchParams();

  const activeCategory =
    categoryMap[category] || "All Categories";

  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [favorites, setFavorites] = useState([]);
  const [showAllPeople, setShowAllPeople] = useState(false);
  const [dismissedPeople, setDismissedPeople] = useState([]);
  const [communityUsers, setCommunityUsers] = useState([]);
  const [skillRequests, setSkillRequests] = useState([]);
  const [dataError, setDataError] = useState("");
  const [loadingData, setLoadingData] = useState(true);

  const acceptedConnections = useMemo(
    () => getAcceptedConnections(skillRequests, currentUser),
    [currentUser, skillRequests]
  );

  const suggestedPeople = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const currentSkills = getUserSkills(currentUser).map((skill) =>
      skill.toLowerCase()
    );

    return communityUsers
      .map((user, index) => {
        const skills = getUserSkills(user);
        const id = user.id ?? user.email ?? `${user.name || "member"}-${index}`;
        const specialization =
          typeof user.specialization === "string"
            ? user.specialization.trim()
            : "";
        const categorySkills =
          activeCategory === "All Categories"
            ? skills.length > 0
              ? skills
              : specialization
                ? [specialization]
                : []
            : skills.filter((skill) =>
                skillMatchesCategory(skill, user, activeCategory)
              );
        const matchingSearchSkills = keyword
          ? categorySkills.filter((skill) =>
              skill.toLowerCase().includes(keyword)
            )
          : categorySkills;
        const name =
          typeof user.name === "string" && user.name.trim()
            ? user.name
            : "SkillSwap Member";
        const matchesName = name.toLowerCase().includes(keyword);
        const matchesBio =
          typeof user.bio === "string" &&
          user.bio.toLowerCase().includes(keyword);

        if (
          categorySkills.length === 0 ||
          (keyword &&
            !matchesName &&
            !matchesBio &&
            matchingSearchSkills.length === 0)
        ) {
          return null;
        }

        const primarySkill =
          matchingSearchSkills[0] ||
          categorySkills[0] ||
          specialization;

        return {
          id,
          user,
          skills,
          primarySkill,
          sharedSkill: categorySkills.find((skill) =>
            currentSkills.includes(skill.toLowerCase())
          ),
          request: currentUser && primarySkill
            ? findSkillRequest(
                skillRequests,
                currentUser,
                { id: user.id ?? null, role: user.role },
                primarySkill
              )
            : null,
        };
      })
      .filter(Boolean)
      .filter(
        (person) =>
          person.primarySkill &&
          !dismissedPeople.includes(person.id) &&
          !acceptedConnections.some((connection) =>
            matchesRequestAccount(connection, person.user)
          )
      );
  }, [
    acceptedConnections,
    activeCategory,
    communityUsers,
    currentUser,
    dismissedPeople,
    search,
    skillRequests,
  ]);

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
            error.response?.data?.message || "Unable to load people."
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

  // Favorite toggle
  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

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
                  setShowAllPeople(false);
                }}
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearch("");
                    setShowAllPeople(false);
                  }}
                >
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

            {loadingData ? (
              <p className="no-skills" role="status">Loading people...</p>
            ) : dataError ? (
              <p className="alert alert-danger" role="alert">{dataError}</p>
            ) : suggestedPeople.length === 0 ? (
              <div className="no-skills">
                <i className="bi bi-search"></i>
                <h4>No people found</h4>
                <p>Try changing your search or category.</p>
                {(search || category !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setShowAllPeople(false);
                      if (category !== "all") navigate("/explore");
                    }}
                  >
                    Clear Search and Category
                  </button>
                )}
              </div>
            ) : (
              <section className="people-suggestions" aria-labelledby="people-suggestions-title">
                <div className="people-suggestions-heading">
                  <h2 id="people-suggestions-title">People you may know</h2>
                  {suggestedPeople.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllPeople((showAll) => !showAll)}
                      aria-expanded={showAllPeople}
                      aria-controls="people-suggestions-grid"
                    >
                      {showAllPeople ? "Show less" : "Show all"}
                    </button>
                  )}
                </div>

                <div className="people-suggestions-grid" id="people-suggestions-grid">
                  {(showAllPeople
                    ? suggestedPeople
                    : suggestedPeople.slice(0, 4)
                  ).map((person, index) => {
                    const requestStatus = person.request?.status;
                    const requestPending = requestStatus === "Pending";
                    const isFavorite = favorites.includes(person.id);
                    const displaySkills =
                      person.user.specialization ||
                      person.skills.slice(0, 2).join(" | ") ||
                      "SkillSwap member";
                    const connectionContext = person.sharedSkill
                      ? `Shared skill: ${person.sharedSkill}`
                      : person.user.location ||
                        `${person.user.role || "Community"} · ${person.skills.length} ${
                          person.skills.length === 1 ? "skill" : "skills"
                        } listed`;

                    return (
                      <article className="people-suggestion-card" key={person.id}>
                        <div
                          className={`people-card-cover people-card-cover-${index % 4}`}
                          aria-hidden="true"
                        >
                          <i className="bi bi-stars"></i>
                        </div>

                        <button
                          className={`people-card-favorite ${
                            isFavorite ? "favorited" : ""
                          }`}
                          type="button"
                          aria-label={
                            isFavorite
                              ? `Remove ${person.user.name || "member"} from favorites`
                              : `Add ${person.user.name || "member"} to favorites`
                          }
                          aria-pressed={isFavorite}
                          onClick={() => toggleFavorite(person.id)}
                        >
                          <i
                            className={
                              isFavorite ? "bi bi-heart-fill" : "bi bi-heart"
                            }
                            aria-hidden="true"
                          ></i>
                        </button>

                        <button
                          className="people-card-dismiss"
                          type="button"
                          aria-label={`Hide ${person.user.name || "member"}`}
                          onClick={() =>
                            setDismissedPeople((dismissed) => [
                              ...dismissed,
                              person.id,
                            ])
                          }
                        >
                          <i className="bi bi-x-lg" aria-hidden="true"></i>
                        </button>

                        {person.user.profileImage ? (
                          <img
                            className="people-card-avatar"
                            src={person.user.profileImage}
                            alt=""
                          />
                        ) : (
                          <div className="people-card-avatar people-card-avatar-fallback">
                            <i className="bi bi-person-fill" aria-hidden="true"></i>
                          </div>
                        )}

                        <div className="people-card-content">
                          <button
                            className="people-card-name"
                            type="button"
                            disabled={!person.user.id || !person.user.role}
                            onClick={() =>
                              navigate(
                                `/profile/${encodeURIComponent(
                                  person.user.role
                                )}/${encodeURIComponent(person.user.id)}`
                              )
                            }
                          >
                            {person.user.name || "SkillSwap Member"}
                          </button>
                          <p className="people-card-skills">{displaySkills}</p>
                          <p className="people-card-context">
                            <i className="bi bi-people" aria-hidden="true"></i>
                            <span>{connectionContext}</span>
                          </p>
                          <button
                            className="people-card-connect"
                            type="button"
                            disabled={requestPending}
                            onClick={() =>
                              sendRequest({
                                teacherId: person.user.id,
                                teacherRole: person.user.role,
                                name: person.primarySkill,
                              })
                            }
                          >
                            <i className="bi bi-person-plus" aria-hidden="true"></i>
                            {requestPending ? "Request sent" : "Connect"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

          </main>
        </div>

      </div>
      <Footer />
    </>
  );
}

export default Explore;
