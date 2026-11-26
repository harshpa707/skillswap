import { useEffect, useMemo, useState } from "react";
import Navbar_section from "./Navbar_section";

const categoryKeywords = {
  programming: [
    "programming", "software", "coding", "developer", "development",
    "react", "javascript", "typescript", "node", "mern", "mean",
    "python", "java", "c++", "c#", ".net", "php", "ruby", "golang",
    "rust", "html", "css", "sql", "mongodb", "database", "frontend",
    "backend", "full stack", "web development", "app development",
  ],
  photography: [
    "photography", "photographer", "photo editing", "camera", "portrait",
    "lighting", "wedding photography", "product photography",
    "mobile photography", "video editing", "videography", "premiere",
  ],
  business: [
    "business", "entrepreneurship", "strategy", "finance", "financial",
    "leadership", "management", "project management", "communication",
  ],
  marketing: [
    "marketing", "seo", "social media", "advertising", "ads", "content marketing",
    "email marketing", "google ads", "ppc", "campaign", "branding",
  ],
  design: [
    "design", "ui/ux", "figma", "photoshop", "illustrator", "canva",
    "graphics", "logo", "animation", "typography", "visual", "motion graphics",
    "web design",
  ],
};

function readLocalUsers() {
  try {
    const savedUsers = JSON.parse(localStorage.getItem("users") || "[]");
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    const users = Array.isArray(savedUsers)
      ? savedUsers.filter(
          (user) =>
            user && typeof user === "object" && !Array.isArray(user)
        )
      : [];

    if (
      currentUser &&
      typeof currentUser === "object" &&
      !Array.isArray(currentUser)
    ) {
      const currentEmail =
        typeof currentUser.email === "string"
          ? currentUser.email.trim().toLowerCase()
          : "";
      const currentIndex = users.findIndex((user) => {
        const sameId =
          currentUser.id != null &&
          user.id != null &&
          user.id === currentUser.id;
        const userEmail =
          typeof user.email === "string"
            ? user.email.trim().toLowerCase()
            : "";

        return sameId || Boolean(currentEmail && currentEmail === userEmail);
      });

      if (currentIndex === -1) {
        users.push(currentUser);
      } else {
        users[currentIndex] = { ...users[currentIndex], ...currentUser };
      }
    }

    return users;
  } catch (error) {
    console.error("Unable to load saved skill profiles:", error);
    return [];
  }
}

function getUserSkills(user) {
  if (Array.isArray(user.skills)) {
    return user.skills.filter(
      (skill) => typeof skill === "string" && skill.trim()
    ).map((skill) => skill.trim());
  }

  return typeof user.skills === "string"
    ? user.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
    : [];
}

function matchesCategory(skill, user, category) {
  if (
    typeof user.category === "string" &&
    user.category.trim().toLowerCase() === category
  ) {
    return true;
  }

  const keywords = categoryKeywords[category] || [];
  const normalizedSkill = skill.toLowerCase();
  return keywords.some((keyword) => normalizedSkill.includes(keyword));
}

function SkillCategoryPage({
  category,
  icon,
  eyebrow,
  headline,
  highlight,
  description,
  sectionEyebrow,
  sectionTitle,
  sectionDescription,
  searchPlaceholder,
  color,
}) {
  const [users, setUsers] = useState(readLocalUsers);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const refreshUsers = () => setUsers(readLocalUsers());

    window.addEventListener("storage", refreshUsers);
    window.addEventListener("authChange", refreshUsers);

    return () => {
      window.removeEventListener("storage", refreshUsers);
      window.removeEventListener("authChange", refreshUsers);
    };
  }, []);

  const filteredSkills = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return users.flatMap((user, userIndex) => {
      const categorySkills = getUserSkills(user).filter((skill) =>
        matchesCategory(skill, user, category)
      );

      if (!categorySkills.length) return [];

      const mentor = user.name || "SkillSwap Member";
      const matchesSearch =
        !keyword ||
        [mentor, user.bio, ...categorySkills].some(
          (value) =>
            typeof value === "string" &&
            value.toLowerCase().includes(keyword)
        );

      if (!matchesSearch) return [];

      return [
        {
          id: user.id ?? user.email ?? `${mentor}-${userIndex}`,
          title: categorySkills[0],
          mentor,
          role: user.role || "Member",
          description:
            typeof user.bio === "string" && user.bio.trim()
              ? user.bio
              : "No bio added yet.",
          tags: categorySkills,
        },
      ];
    });
  }, [category, search, users]);

  const sendRequest = (skill) => {
    alert(
      `Connection request sent to ${skill.mentor} for ${skill.title}!`
    );
  };

  return (
    <>
      <Navbar_section />

      <section className={`skill-category-page ${category}-page`}>
        <div className="skill-hero">
          <div className="container">
            <span className="skill-eyebrow">
              <i className={`bi ${icon}`}></i> {eyebrow}
            </span>
            <h1>
              {headline} <span>{highlight}</span>
            </h1>
            <p>{description}</p>
          </div>
        </div>

        <div className="container skill-main">
          <div className="skill-heading">
            <div>
              <span>{sectionEyebrow}</span>
              <h2>{sectionTitle}</h2>
              <p>{sectionDescription}</p>
            </div>
            <span className="skill-total">
              {filteredSkills.length} Skills Found
            </span>
          </div>

          <div className="skill-filters">
            <div className="skill-search">
              <i className="bi bi-search"></i>
              <input
                placeholder={searchPlaceholder}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="row g-4">
            {filteredSkills.map((skill) => (
              <div className="col-lg-4 col-md-6" key={skill.id}>
                <div className="skill-item-card">
                  <div className="skill-card-top">
                    <div className={`skill-card-icon ${color}`}>
                      <i className={`bi ${icon}`}></i>
                    </div>
                  </div>

                  <h3>{skill.title}</h3>
                  <p>{skill.description}</p>

                  <div className="skill-tags">
                    {skill.tags.map((tag, index) => (
                      <span key={`${tag}-${index}`}>{tag}</span>
                    ))}
                  </div>

                  <div className="skill-mentor-row">
                    <div className="skill-avatar">
                      {skill.mentor.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <small>{skill.role}</small>
                      <h5>{skill.mentor}</h5>
                    </div>
                    <button
                      className="skill-action"
                      type="button"
                      onClick={() => sendRequest(skill)}
                    >
                      Connect <i className="bi bi-arrow-up-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredSkills.length === 0 && (
            <div className="skill-empty">
              <i className="bi bi-search"></i>
              <h3>No saved skills found</h3>
              <p>
                {search
                  ? "Try a different search."
                  : "Add matching skills to a saved profile to see them here."}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default SkillCategoryPage;
