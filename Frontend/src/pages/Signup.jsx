import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import RoleSelector from "../components/RoleSelector";

function Signup() {
  const navigate = useNavigate();

  return (
    <AuthLayout>
      <div className="auth-tabs">
        <Link to="/login">Login</Link>
        <Link to="/signup" className="active">
          Sign Up
        </Link>
      </div>

      <RoleSelector
        onChooseRole={(role) => {
          navigate(role === "Student" ? "/signup/student" : "/signup/teacher");
        }}
      />

      <div className="auth-footer">
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </AuthLayout>
  );
}

export default Signup;
