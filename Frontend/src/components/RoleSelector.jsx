
import { useSiteContent } from "../content/siteContentState";

function RoleSelector({ onChooseRole, error }) {
  const content = useSiteContent();
  const roles = [
    {
      value: "Student",
      title: content.signup_student_role_title ?? "I'm a Student",
      description: content.signup_student_role_description ??
        "I want to learn new skills from experts.",
      icon: "bi-mortarboard-fill",
      features: ["Explore teachers", "Learn new skills", "Send learning requests"],
    },
    {
      value: "Teacher",
      title: content.signup_teacher_role_title ?? "I'm a Teacher",
      description: content.signup_teacher_role_description ??
        "I want to teach and share my knowledge.",
      icon: "bi-person-workspace",
      features: ["Create your profile", "Teach your skills", "Connect with learners"],
    },
  ];

  return (
    <div className="role-selector">
      <div className="role-heading">
        <h4>
          {content.signup_role_heading ?? "How do you want to join SkillSwap?"}
        </h4>
        <p>{content.signup_role_description ?? "Select your role to get started"}</p>
      </div>

      <div className="role-options">
        {roles.map((item) => (
          <div key={item.value} className="role-card">
            <div className="role-icon">
              <i className={`bi ${item.icon}`}></i>
            </div>

            <h5>{item.title}</h5>
            <p>{item.description}</p>

            <ul>
              {item.features.map((feature) => (
                <li key={feature}>
                  <i className="bi bi-check-circle-fill"></i>
                  {feature}
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="role-select-btn"
              onClick={() => onChooseRole(item.value)}
            >
              Choose Role
            </button>
          </div>
        ))}
      </div>

      {error && <span className="error-message">{error}</span>}
    </div>
  );
}

export default RoleSelector;
