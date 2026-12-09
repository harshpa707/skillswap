
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Swal from "sweetalert2";
import api from "../services/api";
import { useAuth } from "../auth/useAuth";
import { useSiteContent } from "../content/siteContentState";

function Login() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const content = useSiteContent();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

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
    if (!password) {
      newErrors.password = "Password is required!";
    }

    if (Object.values(newErrors).some((error) => error !== "")) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/login", {
        email: cleanEmail,
        password,
      });
      const user = await refreshUser();
      if (!user) {
        throw new Error("Login succeeded but the account could not be loaded.");
      }

      await Swal.fire({
        icon: "success",
        title: "Login Successful!",
        text: "Welcome to SkillSwap!",
        timer: 1500,
        showConfirmButton: false,
      });

      // Redirect
      if (["student", "teacher"].includes(user.role?.toLowerCase())) {
        navigate("/", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (error) {
      console.error("Unable to log in:", error);

      Swal.fire({
        icon: "error",
        title: "Server Error!",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to connect to server. Please try again.",
        confirmButtonColor: "#ff6900",
      });

    } finally {
      setLoading(false);
    }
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
        <h3>{content.login_title ?? "Welcome Back! 👋"}</h3>
        <p>
          {content.login_description ?? "Login to continue your SkillSwap journey"}
        </p>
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

        {errors.email && (
          <span className="error-message">
            {errors.email}
          </span>
        )}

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
          <span className="error-message">
            {errors.password}
          </span>
        )}

        {/* Forgot Password */}
        <div className="forgot-password-wrapper">
          <Link to="/forgot-password" className="forgot-password-link">
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
          {!loading && <i className="bi bi-arrow-right"></i>}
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
