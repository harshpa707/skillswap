
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../services/api";

function AdminProtectedRoute() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    const verifyAdmin = async () => {
      try {
        await api.get("/admin/me");

        if (active) {
          setIsAdmin(true);
        }
      } catch (error) {
        if (active) {
          setIsAdmin(false);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifyAdmin();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner-border text-warning" />
        <p>Checking admin access...</p>
      </div>
    );
  }

  return isAdmin ? <Outlet /> : <Navigate to="/admin/login" replace />;
}

export default AdminProtectedRoute;
