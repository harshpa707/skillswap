
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import DashboardPageLayout from "../components/DashboardPageLayout";

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser") || "null");
  } catch {
    return null;
  }
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function Profile() {
  const navigate = useNavigate();
  const editSectionRef = useRef(null);

  const [user, setUser] = useState(() => getCurrentUser());
  const [isEditing, setIsEditing] = useState(false);
  const role =
    typeof user?.role === "string" ? user.role.toLowerCase() : "";
  const isStudent = role === "student";
  const isTeacher = role === "teacher";

  const handleStartEditing = () => {
    setIsEditing(true);
    editSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  if (!user) {
    return (
      <div className="profile-page">
        <div className="container text-center py-5">
          <h3>Please Login First</h3>
          <button
            className="btn btn-primary mt-3"
            onClick={() => navigate("/login")}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const input = e.target;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      input.value = "";
      Swal.fire("Error", "Please select a valid image.", "error");
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      input.value = "";
      Swal.fire("Error", "Image size should be less than 1.5 MB.", "error");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      if (reader.error || typeof reader.result !== "string") {
        input.value = "";
        Swal.fire("Error", "Unable to read the selected image.", "error");
        return;
      }

      setUser((prev) => ({
        ...prev,
        profileImage: reader.result,
      }));
      input.value = "";
    };

    reader.readAsDataURL(file);
  };

  const handleCvChange = (e) => {
    const input = e.target;
    const file = input.files?.[0];

    if (!file) return;

    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      input.value = "";
      Swal.fire("Error", "Please select a PDF, DOC, or DOCX CV.", "error");
      return;
    }

    if (file.size > 1 * 1024 * 1024) {
      input.value = "";
      Swal.fire("Error", "CV size should be less than 1 MB.", "error");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      if (reader.error || typeof reader.result !== "string") {
        input.value = "";
        Swal.fire("Error", "Unable to read the selected CV.", "error");
        return;
      }

      setUser((prev) => ({
        ...prev,
        cvData: reader.result,
        cvFileName: file.name,
      }));
      input.value = "";
    };

    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      const cleanName = user.name?.trim();
      const cleanEmail = user.email?.trim().toLowerCase();

      if (!cleanName || cleanName.length < 3 || cleanName.length > 34) {
        Swal.fire("Error", "Please enter a valid name.", "error");
        return;
      }

      if (!/^[A-Za-z ]+$/.test(cleanName)) {
        Swal.fire(
          "Error",
          "Name can contain only letters and spaces.",
          "error"
        );
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail || "")) {
        Swal.fire("Error", "Please enter a valid email.", "error");
        return;
      }

      const cleanProjectLink = user.projectLink?.trim() || "";
      const cleanLinkedinUrl = user.linkedinUrl?.trim() || "";

      if (cleanProjectLink && !isHttpUrl(cleanProjectLink)) {
        Swal.fire("Error", "Please enter a valid project URL.", "error");
        return;
      }

      if (cleanLinkedinUrl && !isHttpUrl(cleanLinkedinUrl)) {
        Swal.fire("Error", "Please enter a valid LinkedIn URL.", "error");
        return;
      }

      const savedUsers = JSON.parse(
        localStorage.getItem("users") || "[]"
      );

      if (!Array.isArray(savedUsers)) {
        throw new Error("Invalid users data");
      }

      const userIndex = savedUsers.findIndex(
        (item) =>
          item.id === user.id ||
          (!item.id &&
            item.email?.trim().toLowerCase() ===
              user.email?.trim().toLowerCase())
      );

      if (userIndex === -1) {
        Swal.fire(
          "Error",
          "User record not found. Please login again.",
          "error"
        );
        return;
      }

      const emailExists = savedUsers.some(
        (item, index) =>
          index !== userIndex &&
          item.email?.trim().toLowerCase() === cleanEmail
      );

      if (emailExists) {
        Swal.fire(
          "Email Already Exists",
          "Please use another email address.",
          "warning"
        );
        return;
      }

      const updatedUser = {
        ...user,
        name: cleanName,
        email: cleanEmail,
        companyName: user.companyName?.trim() || "",
        collegeName: user.collegeName?.trim() || "",
        branch: user.branch?.trim() || "",
        specialization: user.specialization?.trim() || "",
        experience: user.experience?.trim() || "",
        projects: user.projects?.trim() || "",
        skills: Array.isArray(user.skills)
          ? user.skills
              .filter((skill) => typeof skill === "string")
              .join(", ")
          : user.skills?.trim() || "",
        projectLink: cleanProjectLink,
        linkedinUrl: cleanLinkedinUrl,
      };

      savedUsers[userIndex] = {
        ...savedUsers[userIndex],
        ...updatedUser,
      };

      localStorage.setItem("users", JSON.stringify(savedUsers));
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));

      setUser(updatedUser);
      setIsEditing(false);

      await Swal.fire({
        icon: "success",
        title: "Profile Updated!",
        text: "Your profile has been updated successfully.",
        confirmButtonColor: "#0a66c2",
      });
    } catch (error) {
      console.error("Profile update error:", error);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: "Unable to update profile.",
      });
    }
  };

  const handleCancel = () => {
    setUser(getCurrentUser());
    setIsEditing(false);
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
    });

    if (result.isConfirmed) {
      localStorage.removeItem("currentUser");
      localStorage.removeItem("isLoggedIn");

      navigate("/login", { replace: true });
    }
  };

  const skillsList = (Array.isArray(user.skills)
    ? user.skills
    : typeof user.skills === "string"
      ? user.skills.split(",")
      : []
  )
    .map((skill) => (typeof skill === "string" ? skill.trim() : ""))
    .filter(Boolean);

  return (
    <DashboardPageLayout title="Profile">
      <div className="profile-page">

        {/* Profile Cover */}
        <div className="profile-cover">
          <div className="profile-cover-content">
            <span className="profile-cover-label">
              <i className="bi bi-stars"></i> SkillSwap Community
            </span>
            <h2>Build Your Professional Identity</h2>
            <p>Connect, share skills and grow together.</p>
          </div>
        </div>

        <div className="profile-container">

          {/* Profile Intro Card */}
          <div className="profile-intro-card">

            <div className="profile-intro-top">
              <div className="profile-avatar">
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={`${user.name || "User"} profile`}
                    className="profile-avatar-image"
                  />
                ) : (
                  user.name?.charAt(0).toUpperCase() || "U"
                )}
              </div>

              <div className="profile-intro-actions">
                {!isEditing && (
                  <button
                    className="profile-edit-btn"
                    onClick={handleStartEditing}
                  >
                    <i className="bi bi-pencil-square"></i>
                    Edit Profile
                  </button>
                )}

                <button
                  className="profile-logout-btn"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right"></i>
                  Logout
                </button>
              </div>
            </div>

            <div className="profile-intro-details">
              <h2>{user.name || "User Name"}</h2>

              <p className="profile-headline">
                {user.bio?.trim()
                  ? user.bio
                  : "SkillSwap Member | Learning and Sharing Skills"}
              </p>

              <div className="profile-meta">
                <span>
                  <i className="bi bi-envelope"></i>
                  {user.email || "Email not available"}
                </span>

                <span>
                  <i className="bi bi-geo-alt"></i>
                  {user.location || "Location not added"}
                </span>

                <span>
                  <i className="bi bi-person-badge"></i>
                  {user.role || "Student"}
                </span>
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
          </div>

          <div className="profile-content-grid">

            {/* Left Column */}
            <div className="profile-main-column">

              {/* About Section */}
              <div className="profile-section-card">
                <div className="profile-section-heading">
                  <h3>About</h3>
                  <i className="bi bi-person-lines-fill"></i>
                </div>

                <p className="profile-about-text">
                  {user.bio?.trim()
                    ? user.bio
                    : "Add a short introduction about yourself, your interests and what you want to learn."}
                </p>
              </div>

              {/* Skills Section */}
              <div className="profile-section-card">
                <div className="profile-section-heading">
                  <h3>Skills & Expertise</h3>
                  <i className="bi bi-code-slash"></i>
                </div>

                <div className="profile-skills-list">
                  {skillsList.length > 0 ? (
                    skillsList.map((skill, index) => (
                      <span className="profile-skill-badge" key={index}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="profile-empty-text">
                      No skills added yet.
                    </p>
                  )}
                </div>
              </div>

              {/* Personal Information */}
              <div className="profile-section-card" ref={editSectionRef}>
                <div className="profile-section-heading">
                  <div>
                    <h3>Personal Information</h3>
                    <p>Manage your personal details</p>
                  </div>

                  <i className="bi bi-person-vcard"></i>
                </div>

                <div className="row g-4">

                  <div className="col-md-6">
                    <label>Full Name</label>
                    <div className="profile-input">
                      <i className="bi bi-person"></i>
                      <input
                        type="text"
                        name="name"
                        value={user.name || ""}
                        onChange={handleChange}
                        disabled={!isEditing}
                        placeholder="Enter your name"
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label>Email Address</label>
                    <div className="profile-input">
                      <i className="bi bi-envelope"></i>
                      <input
                        type="email"
                        name="email"
                        value={user.email || ""}
                        onChange={handleChange}
                        disabled={!isEditing}
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label>Contact Number</label>
                    <div className="profile-input">
                      <i className="bi bi-telephone"></i>
                      <input
                        type="tel"
                        name="contact"
                        value={user.contact || ""}
                        onChange={handleChange}
                        disabled={!isEditing}
                        placeholder="Enter contact number"
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label>Location</label>
                    <div className="profile-input">
                      <i className="bi bi-geo-alt"></i>
                      <input
                        type="text"
                        name="location"
                        value={user.location || ""}
                        onChange={handleChange}
                        disabled={!isEditing}
                        placeholder="Enter location"
                      />
                    </div>
                  </div>

                  {isStudent && (
                    <div className="col-md-6">
                      <label htmlFor="specialization">Specialization</label>
                      <div className="profile-input">
                        <i className="bi bi-award"></i>
                        <input
                          id="specialization"
                          type="text"
                          name="specialization"
                          value={user.specialization || ""}
                          onChange={handleChange}
                          disabled={!isEditing}
                          placeholder="e.g. Web Development"
                        />
                      </div>
                    </div>
                  )}

                  {(isStudent || isTeacher) && (
                    <div className="col-md-6">
                      <label htmlFor="collegeName">College Name</label>
                      <div className="profile-input">
                        <i className="bi bi-mortarboard"></i>
                        <input
                          id="collegeName"
                          type="text"
                          name="collegeName"
                          value={user.collegeName || ""}
                          onChange={handleChange}
                          disabled={!isEditing}
                          placeholder="Enter your college"
                        />
                      </div>
                    </div>
                  )}

                  {isStudent && (
                    <div className="col-md-6">
                      <label htmlFor="branch">Branch</label>
                      <div className="profile-input">
                        <i className="bi bi-diagram-3"></i>
                        <input
                          id="branch"
                          type="text"
                          name="branch"
                          value={user.branch || ""}
                          onChange={handleChange}
                          disabled={!isEditing}
                          placeholder="e.g. Computer Science"
                        />
                      </div>
                    </div>
                  )}

                  {isTeacher && (
                    <div className="col-md-6">
                      <label htmlFor="companyName">Company Name</label>
                      <div className="profile-input">
                        <i className="bi bi-building"></i>
                        <input
                          id="companyName"
                          type="text"
                          name="companyName"
                          value={user.companyName || ""}
                          onChange={handleChange}
                          disabled={!isEditing}
                          placeholder="Enter your company"
                        />
                      </div>
                    </div>
                  )}

                  <div className="col-md-6">
                    <label htmlFor="experience">Experience</label>
                    <div className="profile-input">
                      <i className="bi bi-briefcase"></i>
                      <input
                        id="experience"
                        type="text"
                        name="experience"
                        value={user.experience || ""}
                        onChange={handleChange}
                        disabled={!isEditing}
                        placeholder="e.g. 2 years"
                      />
                    </div>
                  </div>

                  <div className="col-12">
                    <label htmlFor="profileImage">Profile Image</label>
                    <div className="profile-input">
                      <i className="bi bi-image"></i>
                      <input
                        id="profileImage"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        disabled={!isEditing}
                      />
                    </div>

                    {user.profileImage && (
                      <img
                        src={user.profileImage}
                        alt="Profile Preview"
                        className="profile-image-preview"
                      />
                    )}
                  </div>

                  <div className="col-12">
                    <label htmlFor="projects">Projects</label>
                    <textarea
                      id="projects"
                      name="projects"
                      rows="3"
                      className="form-control profile-textarea"
                      value={user.projects || ""}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="Describe your projects"
                    />
                  </div>

                  <div className="col-12">
                    <label htmlFor="projectLink">Project Link</label>
                    <div className="profile-input">
                      <i className="bi bi-link-45deg"></i>
                      <input
                        id="projectLink"
                        type="url"
                        name="projectLink"
                        value={user.projectLink || ""}
                        onChange={handleChange}
                        disabled={!isEditing}
                        placeholder="https://example.com/project"
                      />
                    </div>
                  </div>

                  <div className="col-12">
                    <label htmlFor="linkedinUrl">LinkedIn URL</label>
                    <div className="profile-input">
                      <i className="bi bi-linkedin"></i>
                      <input
                        id="linkedinUrl"
                        type="url"
                        name="linkedinUrl"
                        value={user.linkedinUrl || ""}
                        onChange={handleChange}
                        disabled={!isEditing}
                        placeholder="https://www.linkedin.com/in/your-profile"
                      />
                    </div>
                  </div>

                  <div className="col-12">
                    <label htmlFor="cvUpload">CV Upload</label>
                    <div className="profile-input">
                      <i className="bi bi-file-earmark-person"></i>
                      <input
                        id="cvUpload"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleCvChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <small className="profile-field-hint">
                      PDF, DOC, or DOCX; maximum size 1 MB.
                    </small>
                    {user.cvData && (
                      <a
                        className="profile-cv-download"
                        href={user.cvData}
                        download={user.cvFileName || "resume"}
                      >
                        <i className="bi bi-download"></i>
                        {user.cvFileName || "Download CV"}
                      </a>
                    )}
                  </div>

                  <div className="col-12">
                    <label>About Me</label>
                    <textarea
                      name="bio"
                      rows="3"
                      className="form-control profile-textarea"
                      value={user.bio || ""}
                      onChange={handleChange}
                      disabled={!isEditing}
                      placeholder="Write something about yourself..."
                    />
                  </div>

                  <div className="col-12">
                    <label>My Skills</label>
                    <div className="profile-input">
                      <i className="bi bi-code-slash"></i>
                      <input
                        type="text"
                        name="skills"
                        value={
                          Array.isArray(user.skills)
                            ? user.skills
                                .filter((skill) => typeof skill === "string")
                                .join(", ")
                            : user.skills || ""
                        }
                        onChange={handleChange}
                        disabled={!isEditing}
                        placeholder="React, JavaScript, Node.js"
                      />
                    </div>
                    <small className="profile-field-hint">
                      Separate multiple skills using commas.
                    </small>
                  </div>

                </div>

                {isEditing && (
                  <div className="profile-actions">
                    <button
                      className="btn btn-success"
                      onClick={handleSave}
                    >
                      <i className="bi bi-check-circle me-2"></i>
                      Save Changes
                    </button>

                    <button
                      className="btn btn-secondary"
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="profile-side-column">

              <div className="profile-section-card profile-side-card">
                <div className="profile-section-heading">
                  <h3>Profile Details</h3>
                  <i className="bi bi-info-circle"></i>
                </div>

                <div className="profile-detail-item">
                  <i className="bi bi-person-circle"></i>
                  <div>
                    <small>Account Type</small>
                    <strong>{user.role || "Student"}</strong>
                  </div>
                </div>

                <div className="profile-detail-item">
                  <i className="bi bi-envelope"></i>
                  <div>
                    <small>Email</small>
                    <strong>{user.email || "Not added"}</strong>
                  </div>
                </div>

                <div className="profile-detail-item">
                  <i className="bi bi-telephone"></i>
                  <div>
                    <small>Contact</small>
                    <strong>{user.contact || "Not added"}</strong>
                  </div>
                </div>

                <div className="profile-detail-item">
                  <i className="bi bi-geo-alt"></i>
                  <div>
                    <small>Location</small>
                    <strong>{user.location || "Not added"}</strong>
                  </div>
                </div>

                {isStudent && (
                  <div className="profile-detail-item">
                    <i className="bi bi-award"></i>
                    <div>
                      <small>Specialization</small>
                      <strong>{user.specialization || "Not added"}</strong>
                    </div>
                  </div>
                )}

                {(isStudent || isTeacher) && (
                  <div className="profile-detail-item">
                    <i className="bi bi-mortarboard"></i>
                    <div>
                      <small>College</small>
                      <strong>{user.collegeName || "Not added"}</strong>
                    </div>
                  </div>
                )}

                {isStudent && (
                  <div className="profile-detail-item">
                    <i className="bi bi-diagram-3"></i>
                    <div>
                      <small>Branch</small>
                      <strong>{user.branch || "Not added"}</strong>
                    </div>
                  </div>
                )}

                {isTeacher && (
                  <div className="profile-detail-item">
                    <i className="bi bi-building"></i>
                    <div>
                      <small>Company</small>
                      <strong>{user.companyName || "Not added"}</strong>
                    </div>
                  </div>
                )}

                <div className="profile-detail-item">
                  <i className="bi bi-briefcase"></i>
                  <div>
                    <small>Experience</small>
                    <strong>{user.experience || "Not added"}</strong>
                  </div>
                </div>

                <div className="profile-detail-item">
                  <i className="bi bi-kanban"></i>
                  <div>
                    <small>Projects</small>
                    <strong>{user.projects || "Not added"}</strong>
                  </div>
                </div>

                <div className="profile-detail-item">
                  <i className="bi bi-link-45deg"></i>
                  <div>
                    <small>Project Link</small>
                    {user.projectLink && isHttpUrl(user.projectLink) ? (
                      <a
                        className="profile-project-link"
                        href={user.projectLink}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open project
                      </a>
                    ) : (
                      <strong>Not added</strong>
                    )}
                  </div>
                </div>

                <div className="profile-detail-item">
                  <i className="bi bi-linkedin"></i>
                  <div>
                    <small>LinkedIn</small>
                    {user.linkedinUrl && isHttpUrl(user.linkedinUrl) ? (
                      <a
                        className="profile-project-link"
                        href={user.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open LinkedIn profile
                      </a>
                    ) : (
                      <strong>Not added</strong>
                    )}
                  </div>
                </div>

                <div className="profile-detail-item">
                  <i className="bi bi-file-earmark-person"></i>
                  <div>
                    <small>CV</small>
                    {user.cvData ? (
                      <a
                        className="profile-cv-download"
                        href={user.cvData}
                        download={user.cvFileName || "resume"}
                      >
                        Download CV
                      </a>
                    ) : (
                      <strong>Not uploaded</strong>
                    )}
                  </div>
                </div>
              </div>

              <div className="profile-section-card profile-tip-card">
                <i className="bi bi-lightbulb-fill"></i>
                <h4>Build Your Profile</h4>
                <p>
                  Add your skills and personal details to help other
                  members discover you on SkillSwap.
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </DashboardPageLayout>
  );
}

export default Profile;
