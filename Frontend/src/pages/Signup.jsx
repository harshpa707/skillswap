
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Swal from "sweetalert2";

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleSignup = async (e) => {
    e.preventDefault();

    const newErrors = {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    };

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Name validation
    if (!cleanName) {
      newErrors.name = "Name is required!";
    } else if (cleanName.length < 3 || cleanName.length > 34) {
      newErrors.name = "Name must be between 3 and 34 characters.";
    } else if (!/^[A-Za-z ]+$/.test(cleanName)) {
      newErrors.name = "Name can contain only letters and spaces.";
    } else if (/([A-Za-z])\1/i.test(cleanName)) {
      newErrors.name = "Consecutive repeated letters are not allowed.";
    }

    // Email validation
    if (!cleanEmail) {
      newErrors.email = "Email is required!";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Password validation
    if (!password) {
      newErrors.password = "Password is required!";
    } else if (password.length < 3 || password.length > 14) {
      newErrors.password = "Password must be between 3 and 14 characters.";
    } else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      newErrors.password = "Password must contain uppercase and lowercase letters.";
    }

    // Confirm password validation
    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required!";
    } else if (confirmPassword.length < 3 || confirmPassword.length > 14) {
      newErrors.confirmPassword = "Confirm password must be between 3 and 14 characters.";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Password and Confirm Password do not match.";
    }

    if (Object.values(newErrors).some((error) => error !== "")) {
      setErrors(newErrors);
      return;
    }

    // Get existing users
    let existingUsers = [];

    try {
      existingUsers = JSON.parse(localStorage.getItem("users") || "[]");

      if (!Array.isArray(existingUsers)) {
        existingUsers = [];
      }
    } catch {
      setErrors({
        ...newErrors,
        email: "Unable to read saved users!",
      });
      return;
    }

    // Check duplicate email
    const userExists = existingUsers.find(
      (user) => user.email?.trim().toLowerCase() === cleanEmail
    );

    if (userExists) {
      setErrors({
        ...newErrors,
        email: "Email already registered! Please use another email.",
      });
      return;
    }

    // Create user
    const userData = {
      id: Date.now(),
      name: cleanName,
      email: cleanEmail,
      password: password,
      contact: "",
      location: "",
      bio: "",
      skills: "",
      role: "Student",
    };

    // Save user
    try {
      existingUsers.push(userData);

      localStorage.setItem(
        "users",
        JSON.stringify(existingUsers)
      );
    } catch {
      setErrors({
        ...newErrors,
        email: "Unable to save user data!",
      });
      return;
    }

    await Swal.fire({
      icon: "success",
      title: "Signup Successful!",
      text: "Your SkillSwap account has been created.",
      confirmButtonText: "Go to Login",
      confirmButtonColor: "#ff6900",
    });

    navigate("/login");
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
        <h3>Create Account! 👋</h3>
        <p>Join SkillSwap and start learning</p>
      </div>

      <form onSubmit={handleSignup} noValidate>
        {/* Name */}
        <div className="input-group-custom">
          <i className="bi bi-person"></i>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => {
              setName(
                e.target.value.replace(/[^A-Za-z ]/g, "").slice(0, 34)
              );

              setErrors((prev) => ({
                ...prev,
                name: "",
              }));
            }}
          />
        </div>

        {errors.name && (
          <span className="error-message">{errors.name}</span>
        )}

        {/* Email */}
        <div className="input-group-custom">
          <i className="bi bi-envelope"></i>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);

              setErrors((prev) => ({
                ...prev,
                email: "",
              }));
            }}
          />
        </div>

        {errors.email && (
          <span className="error-message">{errors.email}</span>
        )}

        {/* Password */}
        <div className="input-group-custom">
          <i className="bi bi-lock"></i>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value.slice(0, 14));

              setErrors((prev) => ({
                ...prev,
                password: "",
                confirmPassword: "",
              }));
            }}
          />
        </div>

        {errors.password && (
          <span className="error-message">{errors.password}</span>
        )}

        {/* Confirm Password */}
        <div className="input-group-custom">
          <i className="bi bi-shield-lock"></i>

          <input
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value.slice(0, 14));

              setErrors((prev) => ({
                ...prev,
                confirmPassword: "",
              }));
            }}
          />
        </div>

        {errors.confirmPassword && (
          <span className="error-message">
            {errors.confirmPassword}
          </span>
        )}

        {/* Submit Button */}
        <button type="submit" className="auth-submit">
          Create Account
          <i className="bi bi-arrow-right"></i>
        </button>
      </form>

      <div className="auth-footer">
        Already have an account?{" "}
        <Link to="/login">Login</Link>
      </div>
    </AuthLayout>
  );
}

export default Signup;
