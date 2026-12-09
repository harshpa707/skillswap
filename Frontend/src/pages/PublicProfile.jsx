import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar_section from "../components/Navbar_section";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";

function getSkills(profile) {
  const skills = Array.isArray(profile.skills)
    ? profile.skills
    : typeof profile.skills === "string"
      ? profile.skills.split(",")
      : [];

  return skills
    .map((skill) => (typeof skill === "string" ? skill.trim() : ""))
    .filter(Boolean);
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function PublicProfile() {
  const content = useSiteContent();
  const { role, id } = useParams();
  const profileKey = `${role}/${id}`;
  const [result, setResult] = useState({
    key: "",
    profile: null,
    error: "",
  });

  useEffect(() => {
    let ignore = false;

    api
      .get(`/users/${encodeURIComponent(role)}/${encodeURIComponent(id)}`)
      .then(({ data }) => {
        if (!data.user) {
          throw new Error("Profile could not be found.");
        }

        if (!ignore) {
          setResult({ key: profileKey, profile: data.user, error: "" });
        }
      })
      .catch((error) => {
        console.error("Unable to load public profile:", error);
        if (!ignore) {
          setResult({
            key: profileKey,
            profile: null,
            error:
              error.response?.data?.message ||
              error.message ||
              "Unable to load this profile.",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [id, profileKey, role]);

  const loading = result.key !== profileKey;
  const profile = loading ? null : result.profile;
  const error = loading ? "" : result.error;
  const skills = profile ? getSkills(profile) : [];
  const profileRole = profile?.role?.toLowerCase();
  const roleDetail = profileRole === "teacher"
    ? profile?.companyName
    : profile?.collegeName;

  return (
    <>
      <Navbar_section />
      <div className="profile-page public-profile-page">
        <div
          className="profile-cover"
          style={
            profile?.profileCoverImage
              ? {
                  backgroundImage: `linear-gradient(120deg, rgba(6, 69, 121, 0.84), rgba(10, 102, 194, 0.5)), url("${profile.profileCoverImage}")`,
                }
              : undefined
          }
        >
          <div className="profile-cover-content">
            <span className="profile-cover-label">
              <i className="bi bi-stars"></i> SkillSwap Community
            </span>
            <h2>{profile?.name || "Community Profile"}</h2>
            <p>Connect, share skills and grow together.</p>
          </div>
        </div>

        <main className="profile-container">
          {loading ? (
            <p className="text-center py-5">Loading profile...</p>
          ) : error ? (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          ) : profile ? (
            <>
              <section className="profile-intro-card">
                <div className="profile-intro-top">
                  <div className="profile-avatar">
                    {profile.profileImage ? (
                      <img
                        src={profile.profileImage}
                        alt={`${profile.name || "Member"} profile`}
                        className="profile-avatar-image"
                      />
                    ) : (
                      profile.name?.charAt(0).toUpperCase() || "U"
                    )}
                  </div>

                  <div className="profile-intro-actions">
                    <Link className="public-profile-back" to="/explore">
                      <i className="bi bi-arrow-left"></i>
                      Back to Explore
                    </Link>
                  </div>
                </div>

                <div className="profile-intro-details">
                  <h2>{profile.name || "SkillSwap Member"}</h2>

                  <div className="profile-meta">
                    <span>
                      <i className="bi bi-person-badge"></i>
                      {profileRole || "Member"}
                    </span>
                    {profile.location && (
                      <span>
                        <i className="bi bi-geo-alt"></i>
                        {profile.location}
                      </span>
                    )}
                  </div>

                  <div className="profile-community-info">
                    <span>
                      <i className="bi bi-people-fill"></i>
                      SkillSwap Community
                    </span>
                    <span className="profile-member-badge">
                      <i className="bi bi-patch-check-fill"></i>
                      Member
                    </span>
                  </div>
                </div>
              </section>

              <div className="profile-content-grid">
                <div className="profile-main-column">
                  <section className="profile-section-card">
                    <div className="profile-section-heading">
                      <h3>{content.public_profile_about_heading ?? "About"}</h3>
                      <i className="bi bi-person-lines-fill"></i>
                    </div>
                    <p className="profile-about-text">
                      {profile.bio?.trim() || "No introduction added yet."}
                    </p>
                  </section>

                  <section className="profile-section-card">
                    <div className="profile-section-heading">
                      <h3>
                        {content.public_profile_skills_heading ??
                          "Skills & Expertise"}
                      </h3>
                      <i className="bi bi-code-slash"></i>
                    </div>
                    <div className="profile-skills-list">
                      {skills.length > 0 ? (
                        skills.map((skill) => (
                          <span className="profile-skill-badge" key={skill}>
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="profile-empty-text">
                          No skills added yet.
                        </p>
                      )}
                    </div>
                  </section>
                </div>

                <aside className="profile-side-column">
                  <section className="profile-section-card profile-side-card">
                    <div className="profile-section-heading">
                      <h3>
                        {content.public_profile_details_heading ??
                          "Profile Details"}
                      </h3>
                      <i className="bi bi-info-circle"></i>
                    </div>

                    <div className="profile-detail-item">
                      <i className="bi bi-person-circle"></i>
                      <div>
                        <small>Account Type</small>
                        <strong>{profileRole || "Member"}</strong>
                      </div>
                    </div>

                    {roleDetail && (
                      <div className="profile-detail-item">
                        <i className="bi bi-building"></i>
                        <div>
                          <small>
                            {profileRole === "teacher" ? "Company" : "College"}
                          </small>
                          <strong>{roleDetail}</strong>
                        </div>
                      </div>
                    )}

                    {profile.experience && (
                      <div className="profile-detail-item">
                        <i className="bi bi-briefcase"></i>
                        <div>
                          <small>Experience</small>
                          <strong>{profile.experience}</strong>
                        </div>
                      </div>
                    )}

                    {profile.projectLink && isHttpUrl(profile.projectLink) && (
                      <div className="profile-detail-item">
                        <i className="bi bi-link-45deg"></i>
                        <div>
                          <small>Project</small>
                          <a
                            className="profile-project-link"
                            href={profile.projectLink}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open project
                          </a>
                        </div>
                      </div>
                    )}

                    {profile.linkedinUrl && isHttpUrl(profile.linkedinUrl) && (
                      <div className="profile-detail-item">
                        <i className="bi bi-linkedin"></i>
                        <div>
                          <small>LinkedIn</small>
                          <a
                            className="profile-project-link"
                            href={profile.linkedinUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open LinkedIn profile
                          </a>
                        </div>
                      </div>
                    )}
                  </section>
                </aside>
              </div>
            </>
          ) : null}
        </main>
      </div>
    </>
  );
}

export default PublicProfile;
