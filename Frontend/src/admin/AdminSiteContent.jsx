import { useEffect, useState } from "react";
import api from "../services/api";
import {
  siteContentDefaults,
  siteContentFields,
} from "../content/siteContentFields";
import { useSetSiteContent } from "../content/siteContentState";
import "./Admin.css";

const groupedFields = siteContentFields.reduce((groups, field) => {
  if (!groups[field.page]) groups[field.page] = [];
  groups[field.page].push(field);
  return groups;
}, {});

function AdminSiteContent() {
  const setSiteContent = useSetSiteContent();
  const [values, setValues] = useState(siteContentDefaults);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const [draftValue, setDraftValue] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get("/admin/content")
      .then(({ data }) => {
        if (active) {
          setValues({
            ...siteContentDefaults,
            ...data.values,
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setLoadFailed(true);
          setError(
            requestError.response?.data?.message ||
              "Unable to load site content."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openEditor = (field) => {
    setActiveField(field);
    setDraftValue(values[field.key] ?? "");
    setError("");
    setSuccess("");
  };

  const closeEditor = () => {
    if (saving) return;
    setActiveField(null);
    setDraftValue("");
    setError("");
  };

  const handleHeroImageUpload = async (file, input) => {
    if (!file) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const formData = new FormData();
      formData.append("image", file);

      const { data } = await api.post(
        "/admin/content/hero-image",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      const imageUrl = data.image?.url;
      if (!imageUrl) {
        throw new Error("The upload response did not contain an image URL.");
      }

      setValues((current) => ({
        ...current,
        home_hero_image: imageUrl,
      }));
      setSiteContent((current) => ({
        ...current,
        home_hero_image: imageUrl,
      }));
      setSuccess("Hero image uploaded successfully.");
      setActiveField(null);
      setDraftValue("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to upload the hero image."
      );
    } finally {
      input.value = "";
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!activeField) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) {
        setActiveField(null);
        setDraftValue("");
        setError("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeField, saving]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!activeField) return;

    const nextValues = {
      ...values,
      [activeField.key]: draftValue,
    };
    const overrides = Object.fromEntries(
      siteContentFields
        .filter((field) => nextValues[field.key] !== field.defaultValue)
        .map((field) => [field.key, nextValues[field.key]])
    );

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const { data } = await api.put("/admin/content", {
        values: overrides,
      });
      const savedValues = {
        ...siteContentDefaults,
        ...data.values,
      };
      setValues(savedValues);
      setSiteContent(data.values);
      setSuccess(`${activeField.label} updated successfully.`);
      setActiveField(null);
      setDraftValue("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to save site content."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h2>Site Content</h2>
          <p>
            Edit page text or image URLs; upload a file for the Home hero image.
          </p>
        </div>
      </div>

      {error && (!activeField || loadFailed) && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status" aria-live="polite">
          {success}
        </div>
      )}

      {loading ? (
        <div className="admin-loading">
          <div className="spinner-border text-warning" />
          <p>Loading site content...</p>
        </div>
      ) : (
        <div className="admin-content-groups">
          {Object.entries(groupedFields).map(([page, fields]) => (
            <section className="admin-panel-card" key={page}>
              <h4>{page}</h4>
              <div className="admin-content-items">
                {fields.map((field) => (
                  <article className="admin-content-item" key={field.key}>
                    <div className="admin-content-item-main">
                      <h5>{field.label}</h5>
                      {field.type === "image" ? (
                        <>
                          <p className="admin-content-item-value">
                            {values[field.key] || "No image URL set"}
                          </p>
                          {values[field.key] && (
                            <img
                              className="admin-content-image-preview"
                              src={values[field.key]}
                              alt={`${field.label} preview`}
                            />
                          )}
                        </>
                      ) : (
                        <p className="admin-content-item-value">
                          {values[field.key] ?? ""}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="admin-secondary-btn"
                      onClick={() => openEditor(field)}
                      disabled={loadFailed}
                    >
                      <i className="bi bi-pencil me-2" aria-hidden="true" />
                      Edit
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {activeField && (
        <div
          className="admin-content-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEditor();
          }}
        >
          <section
            className="admin-content-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-content-modal-title"
          >
            <div className="admin-content-modal-heading">
              <div>
                <p>{activeField.page}</p>
                <h3 id="admin-content-modal-title">
                  Edit {activeField.label}
                </h3>
              </div>
              <button
                type="button"
                className="admin-content-modal-close"
                aria-label="Close editor"
                onClick={closeEditor}
                disabled={saving}
              >
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>

            {error && activeField && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="admin-profile-field">
                <label htmlFor={`content-${activeField.key}`}>
                  {activeField.label}
                </label>
                {activeField.type === "image" ? (
                  <>
                    <input
                      className="form-control"
                      id={`content-${activeField.key}`}
                      type="text"
                      inputMode="url"
                      value={draftValue}
                      onChange={(event) => {
                        setDraftValue(event.target.value);
                        setError("");
                      }}
                      placeholder="https://example.com/image.jpg"
                    />
                    {activeField.key === "home_hero_image" && (
                      <div className="admin-content-image-upload">
                        <label htmlFor="hero-image-upload">
                          Or upload a hero image
                        </label>
                        <input
                          className="form-control"
                          id="hero-image-upload"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={saving}
                          onChange={(event) =>
                            handleHeroImageUpload(
                              event.target.files?.[0],
                              event.target
                            )
                          }
                        />
                        <small>
                          Uploading saves the image and replaces the current
                          hero image.
                        </small>
                      </div>
                    )}
                  </>
                ) : (
                  <textarea
                    className="form-control"
                    id={`content-${activeField.key}`}
                    rows={activeField.defaultValue.includes("\n") ? 5 : 3}
                    value={draftValue}
                    onChange={(event) => {
                      setDraftValue(event.target.value);
                      setError("");
                    }}
                  />
                )}
              </div>

              {activeField.type === "image" && draftValue && (
                <img
                  className="admin-content-image-preview admin-content-modal-preview"
                  src={draftValue}
                  alt={`${activeField.label} preview`}
                />
              )}

              <div className="admin-content-modal-actions">
                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={closeEditor}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-primary-btn"
                  disabled={saving || loadFailed}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminSiteContent;
