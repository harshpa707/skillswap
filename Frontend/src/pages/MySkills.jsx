import { useEffect, useMemo, useState } from "react";
import DashboardPageLayout from "../components/DashboardPageLayout";
import {
  matchesRequestAccount,
  readCurrentUser,
} from "../utils/skillRequests";

function getSkillNames(user) {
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

function getSkillLevels(user) {
  return user?.skillLevels &&
    typeof user.skillLevels === "object" &&
    !Array.isArray(user.skillLevels)
    ? user.skillLevels
    : {};
}

function MySkills() {
  const [user, setUser] = useState(readCurrentUser);
  const [isAddingSkill, setIsAddingSkill] = useState(false);
  const [skillName, setSkillName] = useState("");
  const [skillLevel, setSkillLevel] = useState("Beginner");
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState("success");

  useEffect(() => {
    const refreshUser = () => setUser(readCurrentUser());

    window.addEventListener("authChange", refreshUser);
    window.addEventListener("storage", refreshUser);

    return () => {
      window.removeEventListener("authChange", refreshUser);
      window.removeEventListener("storage", refreshUser);
    };
  }, []);

  const skills = useMemo(() => {
    const levels = getSkillLevels(user);

    return getSkillNames(user).map((name) => ({
      name,
      level: levels[name.toLowerCase()] || "Level not set",
    }));
  }, [user]);

  const saveUserSkills = (updatedUser) => {
    const savedUsers = JSON.parse(localStorage.getItem("users") || "[]");

    if (!Array.isArray(savedUsers)) {
      throw new TypeError("Saved users must be an array.");
    }

    const userIndex = savedUsers.findIndex((savedUser) =>
      matchesRequestAccount(savedUser, updatedUser)
    );

    if (userIndex === -1) {
      throw new Error("Your saved account was not found. Please log in again.");
    }

    savedUsers[userIndex] = { ...savedUsers[userIndex], ...updatedUser };
    localStorage.setItem("users", JSON.stringify(savedUsers));
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));
    setUser(updatedUser);
    window.dispatchEvent(new Event("authChange"));
  };

  const handleAddSkill = (event) => {
    event.preventDefault();
    const cleanName = skillName.trim();

    if (!cleanName) return;

    if (
      skills.some(
        (skill) => skill.name.toLowerCase() === cleanName.toLowerCase()
      )
    ) {
      setFeedback("This skill is already in your list.");
      setFeedbackType("danger");
      return;
    }

    try {
      const levels = { ...getSkillLevels(user) };
      levels[cleanName.toLowerCase()] = skillLevel;

      saveUserSkills({
        ...user,
        skills: [...getSkillNames(user), cleanName].join(", "),
        skillLevels: levels,
      });
      setSkillName("");
      setSkillLevel("Beginner");
      setIsAddingSkill(false);
      setFeedback("Skill added successfully.");
      setFeedbackType("success");
    } catch (error) {
      console.error("Unable to add skill:", error);
      setFeedback(error.message || "Unable to add skill. Please try again.");
      setFeedbackType("danger");
    }
  };

  const handleDeleteSkill = (name) => {
    try {
      const levels = { ...getSkillLevels(user) };
      delete levels[name.toLowerCase()];

      saveUserSkills({
        ...user,
        skills: getSkillNames(user)
          .filter((skill) => skill.toLowerCase() !== name.toLowerCase())
          .join(", "),
        skillLevels: levels,
      });
      setFeedback("Skill removed.");
      setFeedbackType("success");
    } catch (error) {
      console.error("Unable to remove skill:", error);
      setFeedback(error.message || "Unable to remove skill. Please try again.");
      setFeedbackType("danger");
    }
  };

  return (
    <DashboardPageLayout title="My Skills">
      <section className="dashboard-panel">
        <div className="panel-header">
          <div>
            <h5>My Skills</h5>
            <small>Manage the skills saved in your profile.</small>
          </div>
          <button
            className="btn btn-primary btn-sm"
            type="button"
            onClick={() => {
              setFeedback("");
              setIsAddingSkill((isOpen) => !isOpen);
            }}
            aria-expanded={isAddingSkill}
            aria-controls="add-skill-form"
          >
            <i className="bi bi-plus-lg me-1"></i>
            Add Skill
          </button>
        </div>

        <p className="text-muted">{skills.length} Skills</p>

        {feedback && (
          <div className={`alert alert-${feedbackType}`} role="status">
            {feedback}
          </div>
        )}

        {isAddingSkill && (
          <form
            className="row g-3 align-items-end border rounded p-3 mb-4"
            id="add-skill-form"
            onSubmit={handleAddSkill}
          >
            <div className="col-md-6">
              <label className="form-label" htmlFor="skill-name">
                Skill name
              </label>
              <input
                className="form-control"
                id="skill-name"
                type="text"
                value={skillName}
                onChange={(event) => setSkillName(event.target.value)}
                placeholder="e.g. React"
                maxLength={60}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="skill-level">
                Level
              </label>
              <select
                className="form-select"
                id="skill-level"
                value={skillLevel}
                onChange={(event) => setSkillLevel(event.target.value)}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div className="col-md-2 d-grid">
              <button className="btn btn-success" type="submit">
                Save Skill
              </button>
            </div>
          </form>
        )}

        {skills.length > 0 ? (
          skills.map((skill) => (
            <div
              key={skill.name.toLowerCase()}
              className="d-flex justify-content-between align-items-center border-bottom py-3"
            >
              <div>
                <h6 className="mb-1">{skill.name}</h6>
                <small>{skill.level}</small>
              </div>
              <button
                className="btn btn-outline-danger btn-sm"
                type="button"
                onClick={() => handleDeleteSkill(skill.name)}
                aria-label={`Delete ${skill.name}`}
              >
                <i className="bi bi-trash"></i> Delete
              </button>
            </div>
          ))
        ) : (
          <p>No skills added yet. Use Add Skill to add one.</p>
        )}
      </section>
    </DashboardPageLayout>
  );
}

export default MySkills;
