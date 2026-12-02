import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Swal from "sweetalert2";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const handleLogin = async (e) => {
    e.preventDefault();

    setErrors({
      email: "",
      password: "",
    });

    const cleanEmail = email.trim().toLowerCase();

    let newErrors = {
      email: "",
      password: "",
    };

    // Email Validation
    if (!cleanEmail) {
      newErrors.email = "Email is required!";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Password Validation
    if (!password) {
      newErrors.password = "Password is required!";
    }

    if (Object.values(newErrors).some((error) => error !== "")) {
      setErrors(newErrors);
      return;
    }

    // Get Registered Users
    let users;

    try {
      users = JSON.parse(localStorage.getItem("users") || "[]");

      if (!Array.isArray(users)) {
        users = [];
      }
    } catch {
      Swal.fire("Error", "Unable to read registered users.", "error");
      return;
    }

    // Check User Email and Password
    const matchedUser = users.find(
      (user) =>
        user.email?.trim().toLowerCase() === cleanEmail &&
        user.password === password,
    );

    // Invalid Login
    if (!matchedUser) {
      await Swal.fire({
        icon: "error",
        title: "Login Failed!",
        text: "Invalid email or password.",
        confirmButtonColor: "#ff6900",
      });

      return;
    }

    // Save Login Details
    localStorage.setItem("currentUser", JSON.stringify(matchedUser));

    localStorage.setItem("isLoggedIn", "true");

    // Update Navbar Immediately
    window.dispatchEvent(new Event("authChange"));

    console.log("Login Status:", localStorage.getItem("isLoggedIn"));

    console.log("Current User:", localStorage.getItem("currentUser"));

    // Success Message
    const isStudent =
      typeof matchedUser.role === "string" &&
      matchedUser.role.toLowerCase() === "student";
    const isTeacher =
      typeof matchedUser.role === "string" &&
      matchedUser.role.toLowerCase() === "teacher";

    await Swal.fire({
      icon: "success",
      title: "Login Successful!",
      text: isStudent || isTeacher
        ? "Welcome to SkillSwap!"
        : "Welcome to SkillSwap Dashboard",
      timer: 1500,
      showConfirmButton: false,
    });

    navigate(isStudent || isTeacher ? "/" : "/dashboard", {
      replace: true,
    });
  };

  return (
    <AuthLayout>
      {/* Login Tabs */}
      <div className="auth-tabs">
        <Link to="/login" className="active">
          Login
        </Link>

        <Link to="/signup">Sign Up</Link>
      </div>

      {/* Heading */}
      <div className="auth-heading">
        <h3>Welcome Back! 👋</h3>
        <p>Login to continue your SkillSwap journey</p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleLogin} noValidate>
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

        {errors.email && <span className="error-message">{errors.email}</span>}

        {/* Password */}
        <div className="input-group-custom">
          <i className="bi bi-lock"></i>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);

              setErrors((prev) => ({
                ...prev,
                password: "",
              }));
            }}
          />
        </div>

        {errors.password && (
          <span className="error-message">{errors.password}</span>
        )}

        {/* Submit Button */}
        <button type="submit" className="auth-submit">
          Login
          <i className="bi bi-arrow-right"></i>
        </button>
      </form>

      {/* Footer */}
      <div className="auth-footer">
        Don't have an account? <Link to="/signup">Sign Up</Link>
      </div>
    </AuthLayout>
  );
}

export default Login;
