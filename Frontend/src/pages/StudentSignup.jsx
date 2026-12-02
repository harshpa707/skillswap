
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import AuthLayout from "../components/AuthLayout";
import api from "../services/api";

function StudentSignup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    skills: "",
    contact: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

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

  const handleSignup = async (event) => {
    event.preventDefault();

    const newErrors = {};
    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const skills = formData.skills.trim();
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

    if (!skills) {
      newErrors.skills = "Please enter a skill you want to learn.";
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
  skills,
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
        <h3>Student Signup! 👋</h3>
        <p>Create your Student account.</p>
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

        <div className="input-group-custom">
          <i className="bi bi-lightbulb"></i>
          <input
            type="text"
            name="skills"
            placeholder="What skill do you want to learn?"
            value={formData.skills}
            onChange={handleChange}
          />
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
