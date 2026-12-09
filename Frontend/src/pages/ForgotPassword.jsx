
import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Swal from "sweetalert2";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";

function ForgotPassword() {
  const content = useSiteContent();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Email is required!");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post("/auth/forgot-password", {
        email: cleanEmail,
      });

      await Swal.fire({
        icon: "success",
        title: "Check Your Email!",
        text: "If an account exists with this email, you will receive a password reset link.",
        confirmButtonColor: "#ff6900",
      });

      setEmail("");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Request Failed!",
        text:
          error.response?.data?.message ||
          "Unable to process your request. Please try again.",
        confirmButtonColor: "#ff6900",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h3>{content.forgot_password_title ?? "Forgot Password? 🔐"}</h3>
        <p>
          {content.forgot_password_description ??
            "Enter your registered email address. We will send you a password reset link."}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="input-group-custom">
          <i className="bi bi-envelope"></i>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
          />
        </div>

        {error && (
          <span className="error-message">
            {error}
          </span>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? "Sending..." : "Send Reset Link"}

          {!loading && (
            <i className="bi bi-arrow-right"></i>
          )}
        </button>
      </form>

      <div className="auth-footer">
        Remember your password?{" "}
        <Link to="/login">Back to Login</Link>
      </div>
    </AuthLayout>
  );
}

export default ForgotPassword;
