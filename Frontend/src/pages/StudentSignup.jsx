
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import AuthLayout from "../components/AuthLayout";
import api from "../services/api";
import { categoryKeywords } from "../utils/categoryKeywords";
import { useSiteContent } from "../content/siteContentState";

const allSkills = [...new Set(Object.values(categoryKeywords).flat())];

function StudentSignup() {
  const content = useSiteContent();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    skills: [],
    contact: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [showSkills, setShowSkills] = useState(false);
  const [skillSearch, setSkillSearch] = useState("");

  const filteredSkills = allSkills.filter(
    (skill) =>
      skill.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !formData.skills.includes(skill)
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "name"
          ? value.replace(/[^A-Za-z ]/g, "").slice(0, 34)
          : name === "password" || name === "confirmPassword"
            ? value.slice(0, 14)
            : value,
    }));

    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSkillSelect = (skill) => {
    if (formData.skills.length >= 5) {
      Swal.fire({
        icon: "warning",
        title: "Maximum 5 Skills",
        text: "You can select only 5 skills.",
        confirmButtonColor: "#ff6900",
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));
    setErrors((prev) => ({ ...prev, skills: "" }));
    setSkillSearch("");
  };

  const removeSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
    setErrors((prev) => ({ ...prev, skills: "" }));
  };

  const handleSignup = async (event) => {
    event.preventDefault();

    const newErrors = {};
    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const contact = formData.contact.trim();
    const contactDigits = contact.replace(/\D/g, "");

    if (!name) {
      newErrors.name = "Name is required.";
    } else if (name.length < 3 || name.length > 34) {
      newErrors.name = "Name must be between 3 and 34 characters.";
    } else if (/([A-Za-z])\1{2}/i.test(name)) {
      newErrors.name = "A letter cannot repeat more than twice.";
    }

    if (!email) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (formData.skills.length === 0) {
      newErrors.skills = "Please select at least one skill.";
    }

    if (!contact) {
      newErrors.contact = "Phone number is required.";
    } else if (contactDigits.length < 7 || contactDigits.length > 15) {
      newErrors.contact = "Enter a valid phone number.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (
      formData.password.length < 3 ||
      formData.password.length > 14
    ) {
      newErrors.password = "Password must be between 3 and 14 characters.";
    } else if (
      !/[A-Z]/.test(formData.password) ||
      !/[a-z]/.test(formData.password)
    ) {
      newErrors.password = "Use uppercase and lowercase letters.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.values(newErrors).some(Boolean)) {
      setErrors(newErrors);
      return;
    }

    try {
      const response = await api.post("/auth/student/signup", {
        name,
        email,
        skills: formData.skills,
        contact,
        password: formData.password,
      });

      if (response.data.success) {
        await Swal.fire({
          icon: "success",
          title: "Signup Successful!",
          text: "Your Student account has been created.",
          confirmButtonColor: "#ff6900",
        });

        navigate("/login");
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        email:
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
      }));
    }
  };

  return (
    <AuthLayout>
      <div className="auth-tabs">
        <Link to="/login">Login</Link>
        <Link to="/signup" className="active">Sign Up</Link>
      </div>

      <div className="auth-heading">
        <h3>{content.student_signup_title ?? "Student Signup! 👋"}</h3>
        <p>
          {content.student_signup_description ?? "Create your Student account."}
        </p>
      </div>

      <form onSubmit={handleSignup} noValidate>
        <div className="input-group-custom">
          <i className="bi bi-person"></i>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>
        {errors.name && <span className="error-message">{errors.name}</span>}

        <div className="input-group-custom">
          <i className="bi bi-envelope"></i>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
          />
        </div>
        {errors.email && <span className="error-message">{errors.email}</span>}

        <div
          className="student-skill-picker"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setShowSkills(false);
            }
          }}
        >
          <div className="input-group-custom skill-input-wrapper">
            <i className="bi bi-lightbulb"></i>
            <input
              type="text"
              placeholder="What skills do you want to learn?"
              value={skillSearch}
              onFocus={() => setShowSkills(true)}
              onChange={(event) => {
                setSkillSearch(event.target.value);
                setShowSkills(true);
              }}
              autoComplete="off"
              aria-label="Search skills to learn"
              aria-expanded={showSkills}
              aria-controls="student-skill-dropdown"
            />
          </div>

          <div className="selected-skills">
            {formData.skills.map((skill) => (
              <span className="skill-tag" key={skill}>
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  aria-label={`Remove ${skill}`}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>

          {showSkills && (
            <div className="skill-dropdown" id="student-skill-dropdown">
              {filteredSkills.length > 0 ? (
                filteredSkills.map((skill) => (
                  <button
                    type="button"
                    key={skill}
                    className="skill-option"
                    onClick={() => handleSkillSelect(skill)}
                  >
                    {skill}
                    <i className="bi bi-plus-circle" aria-hidden="true"></i>
                  </button>
                ))
              ) : (
                <p>No skills found.</p>
              )}
            </div>
          )}

          <p className="skill-limit">
            Select up to 5 skills ({formData.skills.length}/5)
          </p>
        </div>
        {errors.skills && <span className="error-message">{errors.skills}</span>}

        <div className="input-group-custom">
          <i className="bi bi-telephone"></i>
          <input
            type="tel"
            name="contact"
            placeholder="Enter your phone number"
            value={formData.contact}
            onChange={handleChange}
          />
        </div>
        {errors.contact && (
          <span className="error-message">{errors.contact}</span>
        )}

        <div className="input-group-custom">
          <i className="bi bi-lock"></i>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
          />
        </div>
        {errors.password && (
          <span className="error-message">{errors.password}</span>
        )}

        <div className="input-group-custom">
          <i className="bi bi-shield-lock"></i>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
          />
        </div>
        {errors.confirmPassword && (
          <span className="error-message">{errors.confirmPassword}</span>
        )}

        <button type="submit" className="auth-submit">
          Create Student Account
          <i className="bi bi-arrow-right"></i>
        </button>
      </form>

      <div className="auth-footer">
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </AuthLayout>
  );
}

export default StudentSignup;
