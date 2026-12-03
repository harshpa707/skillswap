import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

function ProtectedRoute({ children }) {
  const { user, loading, authError, refreshUser } = useAuth();

  if (loading) {
    return <p className="container py-5 text-center">Checking your login…</p>;
  }

  if (authError) {
    return (
      <div className="container py-5 text-center" role="alert">
        <p>{authError}</p>
        <button
          className="btn btn-primary"
          onClick={() => refreshUser().catch((error) => console.error(error))}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children ? children : <Outlet />;
}

export default ProtectedRoute;
