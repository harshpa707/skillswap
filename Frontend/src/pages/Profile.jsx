
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Cropper from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import DashboardPageLayout from "../components/DashboardPageLayout";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";

const MAX_PROFILE_IMAGE_BYTES = 1024 * 1024;
const MAX_SOURCE_IMAGE_BYTES = 20 * 1024 * 1024;

async function createCroppedProfileImage(imageSource, cropArea) {
  const image = new Image();
  image.src = imageSource;
  await image.decode();

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to process the selected image.");
  }

  let outputSize = Math.max(
    32,
    Math.min(800, Math.round(Math.min(cropArea.width, cropArea.height)))
  );

  while (outputSize >= 32) {
    canvas.width = outputSize;
    canvas.height = outputSize;
    context.drawImage(
      image,
      cropArea.x,
      cropArea.y,
      cropArea.width,
      cropArea.height,
      0,
      0,
      outputSize,
      outputSize
    );

    for (let quality = 0.92; quality >= 0.32; quality -= 0.1) {
      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, "image/webp", Number(quality.toFixed(2)));
      });

      if (!blob) {
        throw new Error("Unable to compress the cropped image.");
      }

      if (blob.size < MAX_PROFILE_IMAGE_BYTES) {
        const extension = blob.type === "image/webp" ? "webp" : "png";
        return new File([blob], `profile-image.${extension}`, {
          type: blob.type || "image/png",
        });
      }
    }

    outputSize = Math.floor(outputSize * 0.75);
  }

  throw new Error("Unable to reduce the image below 1 MB.");
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function ProfileFieldError({ id, message }) {
  if (!message) return null;
  return (
    <small id={id} className="profile-field-error" role="alert">
      {message}
    </small>
  );
}

function Profile() {
  const content = useSiteContent();
  const navigate = useNavigate();
  const avatarImageInputRef = useRef(null);
  const coverImageInputRef = useRef(null);
  const {
    user: account,
    setUser: setAccount,
    logout,
    loading: authLoading,
  } = useAuth();

  const [user, setUser] = useState(account);
  const [uploadingProfileImage, setUploadingProfileImage] = useState(false);
  const [pendingCropImage, setPendingCropImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const role =
    typeof user?.role === "string" ? user.role.toLowerCase() : "";
  const isStudent = role === "student";
  const isTeacher = role === "teacher";

  useEffect(() => {
    if (!pendingCropImage?.previewUrl) return undefined;

    const previewUrl = pendingCropImage.previewUrl;
    return () => URL.revokeObjectURL(previewUrl);
  }, [pendingCropImage]);

  if (authLoading) {
    return <p className="container py-5 text-center">Loading profile...</p>;
  }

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
    setFieldErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  };

  const uploadProfileImage = async (
    file,
    { imageSource, cropArea, successText } = {}
  ) => {
    try {
      setUploadingProfileImage(true);
      const imageToUpload = cropArea
        ? await createCroppedProfileImage(imageSource, cropArea)
        : file;

      const formData = new FormData();
      formData.append("image", imageToUpload);

      const { data } = await api.post(
        "/users/me/profile-image",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      setAccount(data.user);
      setUser(data.user);
      await Swal.fire({
        icon: "success",
        title: "Profile Photo Updated!",
        text:
          successText ||
          "Your profile image has been saved.",
        confirmButtonColor: "#0a66c2",
      });
      return true;
    } catch (error) {
      console.error("Unable to upload profile image:", error);
      await Swal.fire(
        "Upload Failed",
        error.response?.data?.message ||
          error.message ||
          "Unable to upload profile image.",
        "error"
      );
    } finally {
      setUploadingProfileImage(false);
    }
  };

  const handleImageChange = async (e) => {
    const input = e.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      input.value = "";
      Swal.fire("Error", "Choose a PNG, JPEG, WebP, or GIF image.", "error");
      return;
    }

    if (file.size > MAX_SOURCE_IMAGE_BYTES) {
      input.value = "";
      Swal.fire("Error", "Choose an image smaller than 20 MB.", "error");
      return;
    }

    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
      setPendingCropImage({
        file,
        previewUrl: URL.createObjectURL(file),
      });
      input.value = "";
      return;
    }

    try {
      await uploadProfileImage(file);
    } finally {
      input.value = "";
    }
  };

  const handleCropAndUpload = async () => {
    if (!pendingCropImage || !croppedAreaPixels) {
      await Swal.fire(
        "Crop image",
        "Adjust the crop area before uploading.",
        "info"
      );
      return;
    }

    const uploaded = await uploadProfileImage(pendingCropImage.file, {
      imageSource: pendingCropImage.previewUrl,
      cropArea: croppedAreaPixels,
      successText: "Your cropped photo was compressed to under 1 MB and saved.",
    });

    if (uploaded) {
      setPendingCropImage(null);
      setCroppedAreaPixels(null);
    }
  };

  const cancelCrop = () => {
    if (uploadingProfileImage) return;
    setPendingCropImage(null);
    setCroppedAreaPixels(null);
  };

  const handleAvatarClick = () => {
    avatarImageInputRef.current?.click();
  };

  const handleCoverImageChange = (e) => {
    const input = e.target;
    const file = input.files?.[0];

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      input.value = "";
      Swal.fire("Error", "Choose a PNG, JPEG, WebP, or GIF image.", "error");
      return;
    }

    if (file.size > 1 * 1024 * 1024) {
      input.value = "";
      Swal.fire("Error", "Cover image size should be less than 1 MB.", "error");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = async () => {
      if (reader.error || typeof reader.result !== "string") {
        input.value = "";
        Swal.fire("Error", "Unable to read the selected image.", "error");
        return;
      }

      try {
        const { data } = await api.patch("/users/me", {
          profileCoverImage: reader.result,
        });
        setAccount(data.user);
        setUser((currentUser) => ({
          ...currentUser,
          profileCoverImage: data.user.profileCoverImage,
        }));
        await Swal.fire({
          icon: "success",
          title: "Cover Updated!",
          text: "Your background image has been saved.",
          confirmButtonColor: "#0a66c2",
        });
      } catch (error) {
        console.error("Unable to update profile cover image:", error);
        await Swal.fire(
          "Update Failed",
          error.response?.data?.message || "Unable to update cover image.",
          "error"
        );
      } finally {
        input.value = "";
      }
    };

    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      const cleanName = user.name?.trim();
      const cleanEmail = user.email?.trim().toLowerCase();
      const cleanProjectLink = user.projectLink?.trim() || "";
      const cleanLinkedinUrl = user.linkedinUrl?.trim() || "";
      const cleanProjects =
        typeof user.projects === "string" ? user.projects.trim() : "";
      const cleanBio = typeof user.bio === "string" ? user.bio.trim() : "";
      const cleanContact = user.contact?.trim() || "";
      const cleanLocation = user.location?.trim() || "";
      const cleanSkills =
        Array.isArray(user.skills)
          ? user.skills.filter((skill) => typeof skill === "string").join(", ")
          : (user.skills?.trim() || "");

      const errors = {};

      if (!cleanName || cleanName.length < 3 || cleanName.length > 34) {
        errors.name = "Name must be between 3 and 34 characters.";
      } else if (!/^[A-Za-z ]+$/.test(cleanName)) {
        errors.name = "Name can contain only letters and spaces.";
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail || "")) {
        errors.email = "Enter a valid email address.";
      }

      if (
        cleanContact &&
        (cleanContact.replace(/\D/g, "").length < 7 ||
          cleanContact.replace(/\D/g, "").length > 15)
      ) {
        errors.contact = "Contact number must contain 7 to 15 digits.";
      }

      if (cleanLocation.length > 100) {
        errors.location = "Location must be 100 characters or fewer.";
      }

      if (cleanProjectLink && !isHttpUrl(cleanProjectLink)) {
        errors.projectLink = "Enter a valid project URL starting with http:// or https://.";
      }

      if (cleanLinkedinUrl && !isHttpUrl(cleanLinkedinUrl)) {
        errors.linkedinUrl = "Enter a valid LinkedIn URL starting with http:// or https://.";
      }

      if (cleanProjects.length > 1000) {
        errors.projects = "Projects must be 1000 characters or fewer.";
      }

      if (cleanBio.length > 200) {
        errors.bio = "About Me must be 200 characters or fewer.";
      }

      if (cleanSkills.length > 500) {
        errors.skills = "Skills must be 500 characters or fewer.";
      }

      for (const field of [
        "specialization",
        "collegeName",
        "branch",
        "companyName",
      ]) {
        if (String(user[field]?.trim() || "").length > 100) {
          errors[field] = "This field must be 100 characters or fewer.";
        }
      }

      if (String(user.experience?.trim() || "").length > 50) {
        errors.experience = "Experience must be 50 characters or fewer.";
      }

      setFieldErrors(errors);
      if (Object.keys(errors).length > 0) {
        const firstField = Object.keys(errors)[0];
        document.querySelector(`[name="${firstField}"]`)?.focus();
        return;
      }

      const updatedUser = {
        name: cleanName,
        email: cleanEmail,
        contact: user.contact?.trim() || "",
        location: user.location?.trim() || "",
        companyName: user.companyName?.trim() || "",
        collegeName: user.collegeName?.trim() || "",
        branch: user.branch?.trim() || "",
        specialization: user.specialization?.trim() || "",
        experience: user.experience?.trim() || "",
        projects: cleanProjects,
        bio: cleanBio,
        skills: Array.isArray(user.skills)
          ? user.skills
              .filter((skill) => typeof skill === "string")
              .join(", ")
          : user.skills?.trim() || "",
        projectLink: cleanProjectLink,
        linkedinUrl: cleanLinkedinUrl,
        profileImage: user.profileImage || "",
        profileCoverImage: user.profileCoverImage || "",
        cvData: user.cvData || "",
        cvFileName: user.cvFileName || "",
      };

      const { data } = await api.patch("/users/me", updatedUser);
      setAccount(data.user);
      setUser(data.user);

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
        text:
          error.response?.data?.message ||
          "Unable to update profile.",
      });
    }
  };

  const handleCancel = () => {
    setUser(account);
    setFieldErrors({});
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
      try {
        await logout();
        navigate("/login", { replace: true });
      } catch (error) {
        console.error("Unable to log out:", error);
        await Swal.fire(
          "Logout Failed",
          "Unable to end your session. Please try again.",
          "error"
        );
      }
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
        <div
          className="profile-cover"
          style={
            user.profileCoverImage
              ? {
                  backgroundImage: `linear-gradient(120deg, rgba(6, 69, 121, 0.84), rgba(10, 102, 194, 0.5)), url("${user.profileCoverImage}")`,
                }
              : undefined
          }
        >
          <div className="profile-cover-content">
            <span className="profile-cover-label">
              <i className="bi bi-stars"></i> SkillSwap Community
            </span>
            <h2>
              {content.profile_title ?? "Build Your Professional Identity"}
            </h2>
            <p>Connect, share skills and grow together.</p>
          </div>
          <button
            type="button"
            className="profile-cover-change"
            onClick={() => coverImageInputRef.current?.click()}
            aria-label="Change profile background image"
            title="Change background image"
          >
            <i className="bi bi-camera-fill" aria-hidden="true"></i>
            <span>Change background</span>
          </button>
          <input
            ref={coverImageInputRef}
            className="visually-hidden"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleCoverImageChange}
            tabIndex={-1}
          />
        </div>

        <div className="profile-container">

      
          <div className="profile-intro-card">

            <div className="profile-intro-top">
              <button
                type="button"
                className="profile-avatar-button"
                onClick={handleAvatarClick}
                aria-label="Choose a profile picture"
                disabled={uploadingProfileImage}
              >
                <div className="profile-avatar">
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt=""
                      className="profile-avatar-image"
                    />
                  ) : (
                    user.name?.charAt(0).toUpperCase() || "U"
                  )}
                  <span className="profile-avatar-overlay">
                    <i className="bi bi-camera-fill" aria-hidden="true"></i>
                    <span>
                      {uploadingProfileImage ? "Uploading..." : "Change photo"}
                    </span>
                  </span>
                </div>
              </button>
              <input
                ref={avatarImageInputRef}
                className="visually-hidden"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageChange}
                tabIndex={-1}
              />

              <div className="profile-intro-actions">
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
                  <h3>{content.profile_about_heading ?? "About"}</h3>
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
                  <h3>
                    {content.profile_skills_heading ?? "Skills & Expertise"}
                  </h3>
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
              <div className="profile-section-card">
                <div className="profile-section-heading">
                  <div>
                    <h3>
                      {content.profile_details_heading ?? "Personal Information"}
                    </h3>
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
                        placeholder="Enter your name"
                        maxLength={34}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? "name-error" : undefined}
                      />
                    </div>
                    <ProfileFieldError id="name-error" message={fieldErrors.name} />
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
                        placeholder="Enter your email"
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? "email-error" : undefined}
                      />
                    </div>
                    <ProfileFieldError id="email-error" message={fieldErrors.email} />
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
                        placeholder="Enter contact number"
                        inputMode="tel"
                        maxLength={20}
                        aria-invalid={Boolean(fieldErrors.contact)}
                        aria-describedby={fieldErrors.contact ? "contact-error" : undefined}
                      />
                    </div>
                    <ProfileFieldError id="contact-error" message={fieldErrors.contact} />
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
                        placeholder="Enter location"
                        maxLength={100}
                        aria-invalid={Boolean(fieldErrors.location)}
                        aria-describedby={fieldErrors.location ? "location-error" : undefined}
                      />
                    </div>
                    <ProfileFieldError id="location-error" message={fieldErrors.location} />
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
                          placeholder="e.g. Web Development"
                          maxLength={100}
                          aria-invalid={Boolean(fieldErrors.specialization)}
                        />
                      </div>
                      <ProfileFieldError message={fieldErrors.specialization} />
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
                          placeholder="Enter your college"
                          maxLength={100}
                          aria-invalid={Boolean(fieldErrors.collegeName)}
                        />
                      </div>
                      <ProfileFieldError message={fieldErrors.collegeName} />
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
                          placeholder="e.g. Computer Science"
                          maxLength={100}
                          aria-invalid={Boolean(fieldErrors.branch)}
                        />
                      </div>
                      <ProfileFieldError message={fieldErrors.branch} />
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
                          placeholder="Enter your company"
                          maxLength={100}
                          aria-invalid={Boolean(fieldErrors.companyName)}
                        />
                      </div>
                      <ProfileFieldError message={fieldErrors.companyName} />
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
                        placeholder="e.g. 2 years"
                        maxLength={50}
                        aria-invalid={Boolean(fieldErrors.experience)}
                      />
                    </div>
                    <ProfileFieldError message={fieldErrors.experience} />
                  </div>

                  <div className="col-12">
                    <label htmlFor="projects">Projects</label>
                    <textarea
                      id="projects"
                      name="projects"
                      rows="3"
                      className="form-control profile-textarea"
                      value={user.projects || ""}
                      maxLength={1000}
                      onChange={handleChange}
                      placeholder="Describe your projects"
                      aria-invalid={Boolean(fieldErrors.projects)}
                    />
                    <small className="profile-field-hint" aria-live="polite">
                      {Math.max(
                        0,
                        1000 -
                          (typeof user.projects === "string"
                            ? user.projects.length
                            : 0)
                      )}{" "}
                      characters remaining
                    </small>
                    <ProfileFieldError message={fieldErrors.projects} />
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
                        placeholder="https://example.com/project"
                        aria-invalid={Boolean(fieldErrors.projectLink)}
                        aria-describedby={fieldErrors.projectLink ? "project-link-error" : undefined}
                      />
                    </div>
                    <ProfileFieldError id="project-link-error" message={fieldErrors.projectLink} />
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
                        placeholder="https://www.linkedin.com/in/your-profile"
                        aria-invalid={Boolean(fieldErrors.linkedinUrl)}
                        aria-describedby={fieldErrors.linkedinUrl ? "linkedin-error" : undefined}
                      />
                    </div>
                    <ProfileFieldError id="linkedin-error" message={fieldErrors.linkedinUrl} />
                  </div>

                  <div className="col-12">
                    <label>About Me</label>
                    <textarea
                      name="bio"
                      rows="3"
                      className="form-control profile-textarea"
                      value={user.bio || ""}
                      maxLength={200}
                      onChange={handleChange}
                      placeholder="Write something about yourself..."
                      aria-invalid={Boolean(fieldErrors.bio)}
                    />
                    <small className="profile-field-hint" aria-live="polite">
                      {Math.max(
                        0,
                        200 -
                          (typeof user.bio === "string" ? user.bio.length : 0)
                      )}{" "}
                      characters remaining
                    </small>
                    <ProfileFieldError message={fieldErrors.bio} />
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
                        placeholder="React, JavaScript, Node.js"
                        maxLength={500}
                        aria-invalid={Boolean(fieldErrors.skills)}
                      />
                    </div>
                    <small className="profile-field-hint">
                      Separate multiple skills using commas.
                    </small>
                    <ProfileFieldError message={fieldErrors.skills} />
                  </div>

                </div>

                <div className="profile-actions">
                  <button
                    className="btn btn-success"
                    onClick={handleSave}
                    disabled={uploadingProfileImage}
                  >
                    <i className="bi bi-check-circle me-2"></i>
                    Save Changes
                  </button>

                  <button
                    className="btn btn-secondary"
                    onClick={handleCancel}
                    disabled={uploadingProfileImage}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="profile-side-column">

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

      {pendingCropImage && (
        <div className="profile-crop-backdrop">
          <section
            className="profile-crop-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-crop-title"
          >
            <div className="profile-crop-heading">
              <div>
                <h2 id="profile-crop-title">Crop your profile photo</h2>
                <p>
                  This image is{" "}
                  {(pendingCropImage.file.size / (1024 * 1024)).toFixed(2)} MB.
                  Crop it and it will be compressed to under 1 MB.
                </p>
              </div>
              <button
                type="button"
                className="profile-crop-close"
                onClick={cancelCrop}
                disabled={uploadingProfileImage}
                aria-label="Cancel image crop"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>

            <div className="profile-crop-frame">
              <Cropper
                image={pendingCropImage.previewUrl}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_croppedArea, croppedPixels) =>
                  setCroppedAreaPixels(croppedPixels)
                }
              />
            </div>

            <label className="profile-crop-zoom" htmlFor="profile-crop-zoom">
              Zoom
              <input
                id="profile-crop-zoom"
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                disabled={uploadingProfileImage}
              />
            </label>

            <div className="profile-crop-actions">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={cancelCrop}
                disabled={uploadingProfileImage}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCropAndUpload}
                disabled={uploadingProfileImage || !croppedAreaPixels}
              >
                {uploadingProfileImage
                  ? "Cropping and uploading..."
                  : "Crop and upload"}
              </button>
            </div>
          </section>
        </div>
      )}
    </DashboardPageLayout>
  );
}

export default Profile;
