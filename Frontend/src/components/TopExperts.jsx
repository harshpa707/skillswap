import { useEffect, useState } from "react";
import { Button, Container } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import { matchesRequestAccount } from "../utils/skillRequests";
import { useSiteContent } from "../content/siteContentState";

function TopExperts({ studentMode = false, teacherMode = false }) {
  const [showAll, setShowAll] = useState(false);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const content = useSiteContent();

  useEffect(() => {
    let ignore = false;
    api.get("/users")
      .then(({ data }) => {
        if (!ignore) setUsers(data.users);
      })
      .catch((requestError) => {
        console.error("Unable to load community profiles:", requestError);
        if (!ignore) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load community profiles."
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const otherUsers = users.filter(
    (user) => !matchesRequestAccount(user, currentUser)
  );
  const visibleUsers = showAll ? otherUsers : otherUsers.slice(0, 4);
  const teachers = otherUsers.filter(
    (user) =>
      typeof user.role === "string" && user.role.toLowerCase() === "teacher"
  );
  const visibleTeachers = showAll ? teachers : teachers.slice(0, 4);

  if (studentMode) {
    return (
      <section className="experts-section student-teachers" id="experts">
        <Container>
          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          <div className="student-section-heading">
            <h2>{content.student_teachers_heading ?? "Top Teachers"}</h2>
            <Link to="/explore/all">
              View All <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          {visibleTeachers.length ? (
            <div className="student-teacher-grid">
              {visibleTeachers.map((teacher, index) => {
                const expertise =
                  teacher.specialization ||
                  (Array.isArray(teacher.skills)
                    ? teacher.skills.join(", ")
                    : teacher.skills) ||
                  "SkillSwap Teacher";

                return (
                  <article
                    className="expert-card"
                    key={teacher.id || teacher.email || index}
                  >
                    {teacher.profileImage ? (
                      <img
                        src={teacher.profileImage}
                        alt=""
                        className="expert-avatar"
                      />
                    ) : (
                      <div className="expert-avatar student-avatar-placeholder">
                        <i className="bi bi-person-fill"></i>
                      </div>
                    )}
                    <h3>{teacher.name || "SkillSwap Teacher"}</h3>
                    <p>{expertise}</p>
                    <div className="expert-rating">
                      <i className="bi bi-mortarboard-fill"></i>
                      <span>Teacher</span>
                    </div>
                    <Link className="expert-connect" to="/explore/all">
                      Explore Skills
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="student-no-teachers">
              No teachers have joined yet. Check back soon.
            </p>
          )}
        </Container>
      </section>
    );
  }

  if (teacherMode) {
    const students = otherUsers.filter(
      (user) =>
        typeof user.role === "string" && user.role.toLowerCase() === "student"
    );
    const visibleStudents = showAll ? students : students.slice(0, 4);

    return (
      <section className="experts-section student-teachers teacher-students">
        <Container>
          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          <div className="student-section-heading">
            <h2>
              {content.teacher_students_heading ?? "Students Looking to Learn"}
            </h2>
            <Link to="/explore/all">
              View All <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          {visibleStudents.length ? (
            <div className="student-teacher-grid">
              {visibleStudents.map((student, index) => {
                const learningSkills =
                  typeof student.skills === "string"
                    ? student.skills.trim() || "Skills to be added"
                    : Array.isArray(student.skills)
                      ? student.skills
                          .filter(
                            (skill) =>
                              typeof skill === "string" && skill.trim()
                          )
                          .join(", ") || "Skills to be added"
                      : "Skills to be added";

                return (
                  <article
                    className="expert-card"
                    key={student.id || student.email || index}
                  >
                    {student.profileImage ? (
                      <img
                        src={student.profileImage}
                        alt=""
                        className="expert-avatar"
                      />
                    ) : (
                      <div className="expert-avatar student-avatar-placeholder">
                        <i className="bi bi-person-fill"></i>
                      </div>
                    )}
                    <h3>{student.name || "SkillSwap Student"}</h3>
                    <p>Wants to learn: {learningSkills}</p>
                    <div className="expert-rating">
                      <i className="bi bi-mortarboard-fill"></i>
                      <span>Student</span>
                    </div>
                    <Link className="expert-connect" to="/explore/all">
                      Explore Students
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="student-no-teachers">
              No students have joined yet. Check back soon.
            </p>
          )}
        </Container>
      </section>
    );
  }

  const handleConnect = async (user) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    const userSkills =
      typeof user.skills === "string"
        ? user.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
        : [];
    const skill = userSkills[0];
    if (!skill) {
      await Swal.fire("No skills listed", "This member has no skills to request yet.", "info");
      return;
    }

    try {
      await api.post("/requests", {
        recipientId: user.id,
        recipientRole: user.role,
        skill,
      });
      await Swal.fire("Request sent", `Your request for ${skill} was sent.`, "success");
    } catch (requestError) {
      console.error("Unable to send connection request:", requestError);
      await Swal.fire(
        "Request not sent",
        requestError.response?.data?.message ||
          "Unable to send the request. Please try again.",
        "error"
      );
    }
  };

  return (
    <section className="experts-section" id="experts">
      <Container>
        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <div className="experts-layout">
          {/* Left Content */}
          <div className="experts-intro">
            <span className="experts-label">
              <i className="bi bi-stars"></i>{" "}
              {content.home_experts_eyebrow ?? "SKILLSWAP PEOPLE"}
            </span>

            <h2>
              {content.home_experts_heading ?? "Learn From Talented People."}
            </h2>

            <p>
              {content.home_experts_description ??
                "Meet passionate people who are ready to share their knowledge and help you grow."}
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

                    {!matchesRequestAccount(user, currentUser) && (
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
