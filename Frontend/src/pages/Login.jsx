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

    if (!cleanEmail) {
      newErrors.email = "Email is required!";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      newErrors.password = "Password is required!";
    }

    if (Object.values(newErrors).some((error) => error !== "")) {
      setErrors(newErrors);
      return;
    }
    let users = [];

    try {
      users = JSON.parse(localStorage.getItem("users") || "[]");

      if (!Array.isArray(users)) {
        users = [];
      }
    } catch {
      Swal.fire("Error", "Unable to read registered users.", "error");
      return;
    }

    const matchedUser = users.find(
      (user) =>
        user.email?.trim().toLowerCase() === cleanEmail &&
        user.password === password,
    );

    if (!matchedUser) {
      await Swal.fire({
        icon: "error",
        title: "Login Failed!",
        text: "Invalid email or password.",
        confirmButtonColor: "#ff6900",
      });
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(matchedUser));
    localStorage.setItem("isLoggedIn", "true");
    console.log("Login Status:", localStorage.getItem("isLoggedIn"));
    console.log("Current User:", localStorage.getItem("currentUser"));


    await Swal.fire({
      icon: "success",
      title: "Login Successful!",
      text: "Welcome to SkillSwap Dashboard",
      timer: 1500,
      showConfirmButton: false,
    });

    navigate("/dashboard", { replace: true });
  };

  return (
    <AuthLayout>
      <div className="auth-tabs">
        <Link to="/login" className="active">
          Login
        </Link>

        <Link to="/signup">Sign Up</Link>
      </div>

      <div className="auth-heading">
        <h3>Welcome Back! 👋</h3>
        <p>Login to continue your SkillSwap journey</p>
      </div>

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
        <button type="submit" className="auth-submit">
          Login
          <i className="bi bi-arrow-right"></i>
        </button>
      </form>

      <div className="auth-footer">
        Don't have an account? <Link to="/signup">Sign Up</Link>
      </div>
    </AuthLayout>
  );
}

export default Login;
