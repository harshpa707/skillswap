
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";
import "./Admin.css";

function AdminRequests() {
  const content = useSiteContent();
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get("status") || "";
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const { data } = await api.get("/admin/requests", {
          params: statusFilter ? { status: statusFilter } : {},
        });
        setRequests(data.requests || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load requests."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [statusFilter]);

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h2>
            {statusFilter
              ? `${statusFilter} Requests`
              : content.admin_requests_title ?? "Skill Requests"}
          </h2>
          <p>Monitor student and teacher skill exchange requests.</p>
        </div>

        <span className="admin-total-count">
          {requests.length} Requests
        </span>
      </div>

      <div className="admin-table-card">
        {error && (
          <div className="alert alert-danger m-3">{error}</div>
        )}

        {loading ? (
          <div className="admin-loading">
            <div className="spinner-border text-warning" />
            <p>Loading requests...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>From User</th>
                  <th>From Role</th>
                  <th>To User</th>
                  <th>To Role</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {requests.length > 0 ? (
                  requests.map((request) => (
                    <tr key={request._id}>
                      <td>
                        <strong>
                          {request.skill || "N/A"}
                        </strong>
                      </td>

                      <td>
                        {request.fromId &&
                        ["student", "teacher"].includes(
                          request.fromRole?.toLowerCase()
                        ) ? (
                          <Link
                            to={`/admin/users/${request.fromRole.toLowerCase()}/${request.fromId}`}
                          >
                            {String(request.fromId)}
                          </Link>
                        ) : (
                          String(request.fromId || "N/A")
                        )}
                      </td>
                      <td>{request.fromRole || "N/A"}</td>
                      <td>
                        {request.toId &&
                        ["student", "teacher"].includes(
                          request.toRole?.toLowerCase()
                        ) ? (
                          <Link
                            to={`/admin/users/${request.toRole.toLowerCase()}/${request.toId}`}
                          >
                            {String(request.toId)}
                          </Link>
                        ) : (
                          String(request.toId || "N/A")
                        )}
                      </td>
                      <td>{request.toRole || "N/A"}</td>

                      <td>
                        <span
                          className={`admin-status ${
                            request.status?.toLowerCase() || "pending"
                          }`}
                        >
                          {request.status || "Pending"}
                        </span>
                      </td>

                      <td>
                        {request.createdAt
                          ? new Date(
                              request.createdAt
                            ).toLocaleDateString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-5">
                      No skill requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminRequests;
