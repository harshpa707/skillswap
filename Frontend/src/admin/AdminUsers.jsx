
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";
import "./Admin.css";

function AdminUsers({ role = "" }) {
  const content = useSiteContent();
  const [searchParams] = useSearchParams();
  const blockedOnly = searchParams.get("blocked") === "true";
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const title = blockedOnly
    ? content.admin_blocked_users_title ?? "Blocked Users"
    : role
      ? `${role.charAt(0).toUpperCase()}${role.slice(1)} Management`
      : content.admin_users_title ?? "All Users";

  const loadUsers = useCallback(async (searchTerm) => {
    const params = {};

    if (role) params.role = role;
    if (blockedOnly) params.blocked = "true";
    if (searchTerm.trim()) params.search = searchTerm.trim();

    const { data } = await api.get("/admin/users", { params });
    return data.users || [];
  }, [blockedOnly, role]);

  useEffect(() => {
    let active = true;

    loadUsers("")
      .then((loadedUsers) => {
        if (active) {
          setUsers(loadedUsers);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to fetch users."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadUsers]);

  const fetchUsers = async (searchTerm) => {
    setLoading(true);
    setError("");

    try {
      setUsers(await loadUsers(searchTerm));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch users."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(search);
  };

  const handleBlock = async (user) => {
    const action = user.isBlocked ? "unblock" : "block";

    if (!window.confirm(`Are you sure you want to ${action} this user?`)) {
      return;
    }

    try {
      await api.patch(
        `/admin/users/${user.role}/${user.id}/status`,
        {
          isBlocked: !user.isBlocked,
        }
      );

      await fetchUsers(search);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update user status."
      );
    }
  };

  const handleDelete = async (user) => {
    if (
      !window.confirm(
        `Permanently delete ${user.name}'s account?`
      )
    ) {
      return;
    }

    try {
      await api.delete(
        `/admin/users/${user.role}/${user.id}`
      );

      await fetchUsers(search);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to delete user."
      );
    }
  };

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h2>{title}</h2>
          <p>View and manage registered SkillSwap accounts.</p>
        </div>

        <span className="admin-total-count">
          {users.length} Users
        </span>
      </div>

      <div className="admin-table-card">
        <form
          className="admin-search-form"
          onSubmit={handleSearch}
        >
          <div className="admin-search-box">
            <i className="bi bi-search" />

            <input
              type="search"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button type="submit" className="admin-primary-btn">
            Search
          </button>

          <button
            type="button"
            className="admin-secondary-btn"
            onClick={() => {
              setSearch("");
              fetchUsers("");
            }}
          >
            Reset
          </button>
        </form>

        {error && (
          <div className="alert alert-danger mx-3">
            {error}
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            <div className="spinner-border text-warning" />
            <p>Loading users...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={`${user.role}-${user.id}`}>
                      <td>
                        <Link
                          className="admin-user-profile-link"
                          to={`/admin/users/${user.role}/${user.id}`}
                        >
                          <div className="admin-user-cell">
                            <div className="admin-user-avatar">
                              {(user.name || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <strong>{user.name || "Unknown"}</strong>
                          </div>
                        </Link>
                      </td>

                      <td>{user.email}</td>

                      <td>
                        <span className="admin-role-badge">
                          {user.role}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            user.isBlocked
                              ? "admin-status blocked"
                              : "admin-status active"
                          }
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td>
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td>
                        <div className="admin-action-buttons">
                          <Link
                            to={`/admin/users/${user.role}/${user.id}`}
                            className="admin-icon-btn"
                            title="View and edit profile"
                            aria-label={`View and edit ${user.name || "user"} profile`}
                          >
                            <i className="bi bi-person-vcard" />
                          </Link>

                          <button
                            type="button"
                            title={user.isBlocked ? "Unblock" : "Block"}
                            className="admin-icon-btn"
                            onClick={() => handleBlock(user)}
                          >
                            <i
                              className={`bi ${
                                user.isBlocked
                                  ? "bi-unlock"
                                  : "bi-lock"
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            className="admin-icon-btn danger"
                            onClick={() => handleDelete(user)}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      No users found.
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

export default AdminUsers;
