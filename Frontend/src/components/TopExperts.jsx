import { useEffect, useState } from "react";
import { Button, Container } from "react-bootstrap";

function readUsers() {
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
          currentUser.id === user.id;
        const userEmail =
          typeof user.email === "string"
            ? user.email.trim().toLowerCase()
            : "";

        return sameId || Boolean(currentEmail && currentEmail === userEmail);
      });

      if (currentIndex === -1) {
        users.push({ ...currentUser, isCurrentUser: true });
      } else {
        users[currentIndex] = {
          ...users[currentIndex],
          ...currentUser,
          isCurrentUser: true,
        };
      }
    }

    return users.filter(
      (user) =>
        (typeof user.name === "string" && user.name.trim()) ||
        (typeof user.email === "string" && user.email.trim())
    );
  } catch (error) {
    console.error("Unable to read saved users:", error);
    return [];
  }
}

function TopExperts() {
  const [showAll, setShowAll] = useState(false);
  const [users, setUsers] = useState(readUsers);

  useEffect(() => {
    const refreshUsers = () => setUsers(readUsers());

    window.addEventListener("authChange", refreshUsers);
    window.addEventListener("storage", refreshUsers);

    return () => {
      window.removeEventListener("authChange", refreshUsers);
      window.removeEventListener("storage", refreshUsers);
    };
  }, []);

  const otherUsers = users.filter((user) => !user.isCurrentUser);
  const visibleUsers = showAll ? otherUsers : otherUsers.slice(0, 4);

  const handleConnect = (user) => {
    const userSkills =
      typeof user.skills === "string"
        ? user.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
        : [];
    const name = user.name || "SkillSwap Member";
    const skill = userSkills[0] || "skill exchange";

    alert(`Connection request sent to ${name} for ${skill}!`);
  };

  return (
    <section className="experts-section" id="experts">
      <Container>
        <div className="experts-layout">
          {/* Left Content */}
          <div className="experts-intro">
            <span className="experts-label">
              <i className="bi bi-stars"></i> SKILLSWAP PEOPLE
            </span>

            <h2>
              Learn From
              <br />
              <span>Talented</span>
              <br />
              People.
            </h2>

            <p>
              Meet passionate people who are ready to share their knowledge and
              help you grow.
            </p>

            {otherUsers.length > 4 && (
              <Button
                className="experts-main-btn"
                onClick={() => setShowAll((current) => !current)}
                aria-expanded={showAll}
                aria-controls="experts-list"
              >
                {showAll ? "Show Less" : "View All"}
                <i className="bi bi-arrow-right" aria-hidden="true"></i>
              </Button>
            )}
          </div>

          {/* Right Experts */}
          <div className="experts-list" id="experts-list">
            {visibleUsers.length > 0 ? (
              visibleUsers.map((user, index) => {
                const userSkills =
                  typeof user.skills === "string"
                    ? user.skills
                        .split(",")
                        .map((skill) => skill.trim())
                        .filter(Boolean)
                    : [];

                return (
                  <div
                    className="expert-row"
                    key={user.id || user.email || index}
                  >
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt=""
                        className="expert-avatar"
                      />
                    ) : (
                      <div
                        className="expert-avatar"
                        aria-hidden="true"
                        style={{
                          display: "grid",
                          placeItems: "center",
                          color: "#75839a",
                        }}
                      >
                        <i className="bi bi-person-circle"></i>
                      </div>
                    )}

                    <div className="expert-details">
                      <h4>{user.name || "SkillSwap Member"}</h4>
                      <p>{user.role || "Member"}</p>
                      <p>
                        {userSkills.length
                          ? userSkills.join(", ")
                          : "No skills added yet."}
                      </p>
                    </div>

                    {!user.isCurrentUser && (
                      <button
                        className="expert-arrow"
                        type="button"
                        aria-label={`Connect with ${user.name || "SkillSwap Member"}`}
                        onClick={() => handleConnect(user)}
                      >
                        <i className="bi bi-arrow-up-right"></i>
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="expert-row">
                <div className="expert-details">
                  <p>No saved users found.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default TopExperts;
