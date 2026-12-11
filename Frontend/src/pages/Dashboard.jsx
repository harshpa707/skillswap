
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import DashboardPageLayout from "../components/DashboardPageLayout";
import api from "../services/api";
import {
  getAcceptedConnections,
  getPendingRequestsForUser,
  matchesRequestAccount,
} from "../utils/skillRequests";
import { useSiteContent } from "../content/siteContentState";
import { useSkillRequests } from "../hooks/useSkillRequests";

function Dashboard() {
  const { user: currentUser } = useAuth();
  const content = useSiteContent();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [messages, setMessages] = useState([]);
  const [messageSearchError, setMessageSearchError] = useState("");
  const showConnections = location.hash === "#my-connections-panel";
  const { requests, error } = useSkillRequests(Boolean(currentUser));
  const mySkills = useMemo(() => {
    if (Array.isArray(currentUser?.skills)) {
      return currentUser.skills.filter(
        (skill) => typeof skill === "string" && skill.trim()
      );
    }

    return typeof currentUser?.skills === "string"
      ? currentUser.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
      : [];
  }, [currentUser]);

  useEffect(() => {
    if (showConnections && location.hash === "#my-connections-panel") {
      document
        .getElementById("my-connections-panel")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.hash, showConnections]);

  const toggleConnections = () => {
    const shouldShowConnections = !showConnections;
    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: shouldShowConnections ? "#my-connections-panel" : "",
      },
      { replace: true }
    );
  };

  const connections = useMemo(
    () => getAcceptedConnections(requests, currentUser),
    [currentUser, requests]
  );
  const searchableSkills = useMemo(() => {
    const skills = [
      ...mySkills,
      ...connections.flatMap((connection) => connection.skills),
    ];
    const uniqueSkills = new Map();

    skills.forEach((skill) => {
      if (typeof skill === "string" && skill.trim()) {
        uniqueSkills.set(skill.trim().toLowerCase(), skill.trim());
      }
    });

    return Array.from(uniqueSkills.values());
  }, [connections, mySkills]);
  const searchResults = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return { contacts: [], skills: [], messages: [] };

    const matchingContacts = connections
      .filter((contact) =>
        [contact.name, contact.email].some(
          (value) =>
            typeof value === "string" && value.toLowerCase().includes(query)
        )
      )
      .slice(0, 5);
    const matchingSkills = searchableSkills
      .filter((skill) => skill.toLowerCase().includes(query))
      .slice(0, 5);
    const matchingMessages = messages
      .map((message) => {
        const otherAccount = matchesRequestAccount(message.from, currentUser)
          ? message.to
          : matchesRequestAccount(message.to, currentUser)
            ? message.from
            : null;
        const contact = connections.find((person) =>
          matchesRequestAccount(person, otherAccount)
        );

        return { message, contact };
      })
      .filter(
        ({ message, contact }) =>
          contact &&
          (message.text?.toLowerCase().includes(query) ||
            contact.name?.toLowerCase().includes(query))
      )
      .slice(0, 5);

    return {
      contacts: matchingContacts,
      skills: matchingSkills,
      messages: matchingMessages,
    };
  }, [connections, currentUser, messages, searchText, searchableSkills]);
  const hasSearchResults =
    searchResults.contacts.length > 0 ||
    searchResults.skills.length > 0 ||
    searchResults.messages.length > 0;

  useEffect(() => {
    if (!currentUser) return undefined;

    let ignore = false;
    api
      .get("/messages")
      .then(({ data }) => {
        if (!ignore) {
          setMessages(Array.isArray(data.messages) ? data.messages : []);
          setMessageSearchError("");
        }
      })
      .catch((loadError) => {
        console.error("Unable to load dashboard search messages:", loadError);
        if (!ignore) {
          setMessageSearchError(
            loadError.response?.data?.message ||
              "Message search is currently unavailable."
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, [currentUser]);

  const openMessages = (contact) => {
    const params = new URLSearchParams({
      contact: String(contact.id || contact.email || ""),
      role: contact.role || "",
    });
    navigate(`/messages?${params.toString()}`);
  };

  const pendingRequestCount = getPendingRequestsForUser(
    requests,
    currentUser
  ).length;

  const stats = [
    {
      title: "My Skills",
      value: mySkills.length,
      icon: "bi bi-book-half",
      color: "orange",
    },
    {
      title: "Requests",
      value: pendingRequestCount,
      icon: "bi bi-arrow-left-right",
      color: "blue",
    },
    {
      title: "Connections",
      value: connections.length,
      icon: "bi bi-people-fill",
      color: "green",
    },
  ];

  return (
    <DashboardPageLayout title="Dashboard">
          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <div className="dashboard-welcome-row">
            <section className="welcome-section">
              <h2>
                {(content.dashboard_welcome_heading ?? "Welcome back, {name}!")
                  .replace("{name}", currentUser?.name || "User")}
              </h2>
              <p>
                {content.dashboard_welcome_description ??
                  "Keep learning, keep sharing!"}
              </p>
            </section>

            <div className="dashboard-search-wrapper">
              <div className="dashboard-search">
                <i className="bi bi-search"></i>
                <input
                  type="text"
                  placeholder="Search contacts, skills, messages..."
                  aria-label="Search contacts, skills, and messages"
                  aria-expanded={Boolean(searchText.trim())}
                  aria-controls="dashboard-search-results"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                />
                {searchText && (
                  <button
                    type="button"
                    className="dashboard-search-clear"
                    aria-label="Clear search"
                    onClick={() => setSearchText("")}
                  >
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>
              {searchText.trim() && (
                <div
                  className="dashboard-search-results"
                  id="dashboard-search-results"
                  role="region"
                  aria-label="Search results"
                >
                  {messageSearchError && (
                    <p className="dashboard-search-error" role="status">
                      {messageSearchError}
                    </p>
                  )}
                  {!hasSearchResults ? (
                    <p className="dashboard-search-empty">
                      No matching contacts, skills, or messages.
                    </p>
                  ) : (
                    <>
                      {searchResults.contacts.length > 0 && (
                        <div className="dashboard-search-group">
                          <h6>Contacts</h6>
                          {searchResults.contacts.map((contact) => (
                            <button
                              type="button"
                              key={`contact-${contact.id || contact.email}`}
                              onClick={() => openMessages(contact)}
                            >
                              <i className="bi bi-person-circle"></i>
                              <span>{contact.name || contact.email}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.skills.length > 0 && (
                        <div className="dashboard-search-group">
                          <h6>Skills</h6>
                          {searchResults.skills.map((skill) => (
                            <button
                              type="button"
                              key={`skill-${skill.toLowerCase()}`}
                              onClick={() =>
                                navigate(
                                  `/explore?search=${encodeURIComponent(skill)}`
                                )
                              }
                            >
                              <i className="bi bi-book-half"></i>
                              <span>{skill}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.messages.length > 0 && (
                        <div className="dashboard-search-group">
                          <h6>Messages</h6>
                          {searchResults.messages.map(({ message, contact }) => (
                            <button
                              type="button"
                              key={`message-${message.id}`}
                              onClick={() => openMessages(contact)}
                            >
                              <i className="bi bi-chat-dots"></i>
                              <span>
                                <strong>{contact.name || "Contact"}</strong>
                                <small>{message.text}</small>
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>


          <section className="dashboard-stats">
            {stats.map((item) => {
              const content = (
                <>
                  <div className={`stat-icon ${item.color}`}>
                    <i className={item.icon}></i>
                  </div>
                  <div className="stat-info">
                    <p>{item.title}</p>
                    <h3>{item.value}</h3>
                  </div>
                </>
              );

              return item.title === "My Skills" ? (
                <Link
                  className="stat-card stat-card-link"
                  key={item.title}
                  to="/my-skills"
                >
                  {content}
                </Link>
              ) : item.title === "Connections" ? (
                <button
                  className="stat-card stat-card-button"
                  key={item.title}
                  type="button"
                  onClick={toggleConnections}
                  aria-expanded={showConnections}
                  aria-controls="my-connections-panel"
                >
                  {content}
                </button>
              ) : (
                <div className="stat-card" key={item.title}>
                  {content}
                </div>
              );
            })}
          </section>

          {showConnections && (
            <section
              className="dashboard-panel mb-4"
              id="my-connections-panel"
            >
              <div className="panel-header">
                <h5>My Connections</h5>
                <span>{connections.length} Connections</span>
              </div>

              {connections.length > 0 ? (
                <div className="row g-3">
                  {connections.map((connection) => (
                    <div
                      className="col-md-6 col-lg-4"
                      key={
                        connection.id ||
                        connection.email ||
                        connection.name
                      }
                    >
                      <div className="border rounded p-3 h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <i className="bi bi-person-circle fs-4"></i>
                          <div>
                            <h6 className="mb-0">
                              {connection.name || "SkillSwap Member"}
                            </h6>
                            {connection.email && (
                              <small>{connection.email}</small>
                            )}
                          </div>
                        </div>
                        <small>
                          Connected through: {connection.skills.join(", ")}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mb-0">No connections yet.</p>
              )}
            </section>
          )}

    </DashboardPageLayout>
  );
}

export default Dashboard;
