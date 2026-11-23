import { useState } from "react";
import DashboardPageLayout from "../components/DashboardPageLayout";

function MySkills() {
  const [skills, setSkills] = useState([
    { id: 1, name: "React", level: "Intermediate" },
    { id: 2, name: "JavaScript", level: "Advanced" },
    { id: 3, name: "Python", level: "Beginner" },
  ]);

  const deleteSkill = (id) => {
    setSkills((prev) => prev.filter((skill) => skill.id !== id));
  };

  return (
    <DashboardPageLayout title="My Skills">
      <section className="dashboard-panel">
        <div className="panel-header">
          <h5>My Skills</h5>
          <span>{skills.length} Skills</span>
        </div>

        {skills.length > 0 ? (
          skills.map((skill) => (
            <div
              key={skill.id}
              className="d-flex justify-content-between align-items-center border-bottom py-3"
            >
              <div>
                <h6 className="mb-1">{skill.name}</h6>
                <small>{skill.level}</small>
              </div>

              <button
                className="btn btn-outline-danger btn-sm"
                onClick={() => deleteSkill(skill.id)}
              >
                <i className="bi bi-trash"></i> Delete
              </button>
            </div>
          ))
        ) : (
          <p>No skills added yet.</p>
        )}
      </section>
    </DashboardPageLayout>
  );
}

export default MySkills;