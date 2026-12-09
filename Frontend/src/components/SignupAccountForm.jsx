import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import AuthLayout from "./AuthLayout";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";

const initialErrors = {
  name: "",
  email: "",
  skills: "",
  contact: "",
  password: "",
  confirmPassword: "",
};

function SignupAccountForm({ role }) {
  const content = useSiteContent();
  const navigate = useNavigate();
  const isStudent = role === "Student";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [skills, setSkills] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState(initialErrors);

  const handleSignup = async (event) => {
    event.preventDefault();

    const newErrors = { ...initialErrors };

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanSkills = skills.trim();
    const cleanContact = contact.trim();

    const contactDigits = cleanContact.replace(/\D/g, "");

    if (!cleanName) {
      newErrors.name = "Name is required.";
    } else if (cleanName.length < 3 || cleanName.length > 34) {
      newErrors.name = "Name must be between 3 and 34 characters.";
    } else if (!/^[A-Za-z ]+$/.test(cleanName)) {
      newErrors.name = "Name can contain only letters and spaces.";
    } else if (/([A-Za-z])\1{2}/i.test(cleanName)) {
      newErrors.name = "A letter cannot be repeated more than twice in a row.";
    }

    if (!cleanEmail) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

  
    if (!cleanSkills) {
      newErrors.skills = isStudent
        ? "Please enter a skill you want to learn."
        : "Please enter your specialization.";
    }

    
    if (isStudent && !cleanContact) {
      newErrors.contact = "Phone number is required.";
    } else if (
      isStudent &&
      (contactDigits.length < 7 || contactDigits.length > 15)
    ) {
      newErrors.contact = "Enter a valid phone number.";
    }


    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 3 || password.length > 14) {
      newErrors.password = "Password must be between 3 and 14 characters.";
    } else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      newErrors.password =
        "Password must contain uppercase and lowercase letters.";
    }

  
    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required.";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }


    if (Object.values(newErrors).some(Boolean)) {
      setErrors(newErrors);
      return;
    }


    try {
      const response = await api.post(
        `/auth/${role.toLowerCase()}/signup`,
        {
        name: cleanName,
        email: cleanEmail,
        skills: cleanSkills,
        contact: isStudent ? cleanContact : "",
        password,
        }
      );

      if (response.data.success) {
        await Swal.fire({
          icon: "success",
          title: "Signup Successful!",
          html: `Your SkillSwap account has been created as a <b>${role}</b>.`,
          confirmButtonText: "Go to Login",
          confirmButtonColor: "#ff6900",
        });

        navigate("/login");
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Something went wrong. Please try again.";

      setErrors((previous) => ({
        ...previous,
        email: message,
      }));
    }
  };

  return (
    <AuthLayout>
      <div className="auth-tabs">
        <Link to="/login">Login</Link>

        <Link to="/signup" className="active">
          Sign Up
        </Link>
      </div>

      <div className="auth-heading">
        <h3>{content.signup_form_heading ?? "Create Account! 👋"}</h3>

        <p>
          Joining as a {role}.{" "}
          <Link className="signup-change-role" to="/signup">
            Change role
          </Link>
        </p>
      </div>

      <form onSubmit={handleSignup} noValidate>
        <div className="input-group-custom">
          <i className="bi bi-person"></i>

          <input
            type="text"
            placeholder="Enter your name"
            aria-label="Name"
            value={name}
            onChange={(event) => {
              setName(
                event.target.value.replace(/[^A-Za-z ]/g, "").slice(0, 34),
              );
              setErrors((previous) => ({ ...previous, name: "" }));
            }}
          />
        </div>

        {errors.name && <span className="error-message">{errors.name}</span>}

        <div className="input-group-custom">
          <i className="bi bi-envelope"></i>

          <input
            type="email"
            placeholder="Enter your email"
            aria-label="Email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((previous) => ({ ...previous, email: "" }));
            }}
          />
        </div>

        {errors.email && <span className="error-message">{errors.email}</span>}

        <div className="input-group-custom">
          <i className={`bi ${isStudent ? "bi-lightbulb" : "bi-award"}`}></i>

          <input
            type="text"
            placeholder={
              isStudent ? "What skill do you want to learn?" : "Specialization"
            }
            aria-label={
              isStudent ? "Skill you want to learn" : "Specialization"
            }
            value={skills}
            onChange={(event) => {
              setSkills(event.target.value);
              setErrors((previous) => ({ ...previous, skills: "" }));
            }}
          />
        </div>

        {errors.skills && (
          <span className="error-message">{errors.skills}</span>
        )}

        {isStudent && (
          <>
            <div className="input-group-custom">
              <i className="bi bi-telephone"></i>

              <input
                type="tel"
                placeholder="Enter your phone number"
                aria-label="Phone number"
                value={contact}
                onChange={(event) => {
                  setContact(event.target.value.slice(0, 20));
                  setErrors((previous) => ({ ...previous, contact: "" }));
                }}
              />
            </div>

            {errors.contact && (
              <span className="error-message">{errors.contact}</span>
            )}
          </>
        )}

        <div className="input-group-custom">
          <i className="bi bi-lock"></i>

          <input
            type="password"
            placeholder="Enter your password"
            aria-label="Password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value.slice(0, 14));

              setErrors((previous) => ({
                ...previous,
                password: "",
                confirmPassword: "",
              }));
            }}
          />
        </div>

        {errors.password && (
          <span className="error-message">{errors.password}</span>
        )}

        <div className="input-group-custom">
          <i className="bi bi-shield-lock"></i>

          <input
            type="password"
            placeholder="Confirm your password"
            aria-label="Confirm password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value.slice(0, 14));

              setErrors((previous) => ({
                ...previous,
                confirmPassword: "",
              }));
            }}
          />
        </div>

        {errors.confirmPassword && (
          <span className="error-message">{errors.confirmPassword}</span>
        )}

        <button type="submit" className="auth-submit">
          Create Account
          <i className="bi bi-arrow-right"></i>
        </button>
      </form>

      <div className="auth-footer">
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </AuthLayout>
  );
}

export default SignupAccountForm;
