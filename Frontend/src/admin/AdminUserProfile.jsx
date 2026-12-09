import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";
import "./Admin.css";

const profileFields = [
  { name: "name", label: "Full name" },
  { name: "email", label: "Email", type: "email" },
  { name: "contact", label: "Contact" },
  { name: "skills", label: "Skills (comma-separated)" },
  { name: "bio", label: "About", multiline: true },
  { name: "location", label: "Location" },
  { name: "specialization", label: "Specialization" },
  { name: "collegeName", label: "College" },
  { name: "branch", label: "Branch" },
  { name: "companyName", label: "Company" },
  { name: "experience", label: "Experience" },
  { name: "projects", label: "Projects", multiline: true },
  { name: "projectLink", label: "Project link" },
  { name: "linkedinUrl", label: "LinkedIn URL" },
  { name: "profileImage", label: "Profile image URL" },
  { name: "profileCoverImage", label: "Cover image URL" },
];

function getFormValues(user) {
  return {
    ...user,
    skills: Array.isArray(user.skills)
      ? user.skills.join(", ")
      : user.skills || "",
  };
}

function formatLastSeen(lastSeen) {
  if (!lastSeen) return "Last seen unavailable";
  return `Last seen ${new Date(lastSeen).toLocaleString()}`;
}

function AdminUserProfile() {
  const content = useSiteContent();
  const { role, id } = useParams();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [presence, setPresence] = useState(null);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await api.get(`/admin/users/${role}/${id}`);
        if (active) setForm(getFormValues(data.user));
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load this user profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [id, role]);

  useEffect(() => {
    let active = true;

    const loadPresence = async () => {
      try {
        const { data } = await api.get(
          `/admin/users/${role}/${id}/presence`
        );
        if (active) setPresence(data.presence);
      } catch (requestError) {
        console.error("Unable to load user presence:", requestError);
      }
    };

    loadPresence();
    const intervalId = window.setInterval(loadPresence, 15000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [id, role]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const { data } = await api.patch(
        `/admin/users/${role}/${id}`,
        form
      );
      setForm(getFormValues(data.user));
      setSuccess("Profile updated successfully.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update this user profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-page-heading admin-user-profile-heading">
        <div>
          <h2>{form?.name || "User Profile"}</h2>
          <p>
            {content.admin_profile_description ??
              "View and update this account's profile information."}
          </p>
        </div>
        <Link className="admin-secondary-btn" to="/admin/users">
          <i className="bi bi-arrow-left me-2" />
          Back to users
        </Link>
      </div>

      {presence && (
        <div className="admin-presence-card" aria-live="polite">
          <span
            className={`admin-presence-indicator ${
              presence.online ? "online" : "offline"
            }`}
          />
          <div>
            <strong>
              {presence.online ? "Online now" : "Offline"}
            </strong>
            <span>
              {presence.online
                ? "Active on SkillSwap"
                : formatLastSeen(presence.lastSeen)}
            </span>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="admin-loading">
          <div className="spinner-border text-warning" />
          <p>Loading user profile...</p>
        </div>
      ) : form ? (
        <form className="admin-profile-card" onSubmit={handleSubmit}>
          <div className="admin-profile-fields">
            {profileFields.map((field) => (
              <label
                className={`admin-profile-field ${
                  field.multiline ? "wide" : ""
                }`}
                htmlFor={`profile-${field.name}`}
                key={field.name}
              >
                <span>{field.label}</span>
                {field.multiline ? (
                  <textarea
                    className="form-control"
                    id={`profile-${field.name}`}
                    name={field.name}
                    rows="4"
                    value={form[field.name] || ""}
                    onChange={handleChange}
                  />
                ) : (
                  <input
                    className="form-control"
                    id={`profile-${field.name}`}
                    name={field.name}
                    type={field.type || "text"}
                    value={form[field.name] || ""}
                    onChange={handleChange}
                  />
                )}
              </label>
            ))}
          </div>

          <div className="admin-profile-actions">
            <button
              type="submit"
              className="admin-primary-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

export default AdminUserProfile;
