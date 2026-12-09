import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Swal from "sweetalert2";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";

function ResetPassword() {
  const content = useSiteContent();
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post(`/auth/reset-password/${token}`, { password });

      await Swal.fire({
        icon: "success",
        title: "Password Reset Successful!",
        text: "Please login with your new password.",
        confirmButtonColor: "#ff6900",
      });

      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to reset your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h3>{content.reset_password_title ?? "Reset Your Password"}</h3>
        <p>
          {content.reset_password_description ??
            "Choose a new password for your SkillSwap account."}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="input-group-custom">
          <i className="bi bi-lock"></i>
          <input
            type="password"
            placeholder="Enter your new password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
          />
        </div>

        <div className="input-group-custom">
          <i className="bi bi-lock"></i>
          <input
            type="password"
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError("");
            }}
          />
        </div>

        {error && <span className="error-message">{error}</span>}

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Resetting..." : "Reset Password"}
          {!loading && <i className="bi bi-arrow-right"></i>}
        </button>
      </form>

      <div className="auth-footer">
        Remember your password? <Link to="/login">Back to Login</Link>
      </div>
    </AuthLayout>
  );
}

export default ResetPassword;
