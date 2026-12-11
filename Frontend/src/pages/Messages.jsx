
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardPageLayout from "../components/DashboardPageLayout";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";

import {
  getAcceptedConnections,
  matchesRequestAccount,
} from "../utils/skillRequests";

function mergeMessages(currentMessages, incomingMessages) {
  const messagesById = new Map(
    currentMessages.map((message) => [message.id, message])
  );

  incomingMessages.forEach((message) => {
    if (message?.id) messagesById.set(message.id, message);
  });

  return Array.from(messagesById.values()).sort(
    (first, second) =>
      new Date(first.createdAt).getTime() -
      new Date(second.createdAt).getTime()
  );
}

// Get initials from name
const getInitials = (name = "User") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

// Format message time
const formatTime = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Format message date
const formatDate = (date) => {
  if (!date) return "";

  const messageDate = new Date(date);

  if (Number.isNaN(messageDate.getTime())) return "";

  if (
    messageDate.toDateString() === new Date().toDateString()
  ) {
    return "Today";
  }

  return messageDate.toLocaleDateString([], {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

function Messages() {
  const content = useSiteContent();
  const { user: currentUser, connectSocket } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // States
  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState([]);

  const [selectedContact, setSelectedContact] = useState(null);
  const [showMobileContacts, setShowMobileContacts] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [searchText, setSearchText] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // ----------------------------------
  // LOAD REQUESTS AND MESSAGES
  // ----------------------------------

  useEffect(() => {
    let ignore = false;

    const loadMessages = async () => {
      try {
        setLoading(true);
        setError("");

        const [requestsResponse, messagesResponse] =
          await Promise.all([
            api.get("/requests"),
            api.get("/messages"),
          ]);

        if (ignore) return;

        setRequests(
          requestsResponse.data.requests || []
        );

        setMessages((currentMessages) =>
          mergeMessages(
            currentMessages,
            messagesResponse.data.messages || []
          )
        );
      } catch (err) {
        console.error("Unable to load messages:", err);

        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load your conversations."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadMessages();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return undefined;

    const receiveMessage = (message) => {
      if (
        !message?.id ||
        (!matchesRequestAccount(message.from, currentUser) &&
          !matchesRequestAccount(message.to, currentUser))
      ) {
        return;
      }

      setMessages((currentMessages) =>
        mergeMessages(currentMessages, [message])
      );
    };

    let hasConnected = socket.connected;
    const syncAfterReconnect = () => {
      if (!hasConnected) {
        hasConnected = true;
        return;
      }

      api
        .get("/messages")
        .then(({ data }) => {
          setMessages((currentMessages) =>
            mergeMessages(
              currentMessages,
              Array.isArray(data.messages) ? data.messages : []
            )
          );
        })
        .catch((syncError) => {
          console.error("Unable to sync messages after reconnect:", syncError);
          setError(
            syncError.response?.data?.message ||
              "Unable to refresh your messages."
          );
        });
    };

    socket.on("message:new", receiveMessage);
    socket.on("connect", syncAfterReconnect);

    return () => {
      socket.off("message:new", receiveMessage);
      socket.off("connect", syncAfterReconnect);
    };
  }, [connectSocket, currentUser]);

  // ----------------------------------
  // ACCEPTED CONNECTIONS
  // ----------------------------------

  const connections = useMemo(() => {
    if (!currentUser) return [];

    return getAcceptedConnections(
      requests,
      currentUser
    );
  }, [requests, currentUser]);

  // ----------------------------------
  // ACTIVE CONTACT
  // ----------------------------------

  const activeContact = useMemo(() => {
    const requestedContact = searchParams.get("contact");
    const requestedRole = searchParams.get("role");
    const requestedConnection = requestedContact
      ? connections.find(
          (contact) =>
            String(contact.id || contact.email || "") === requestedContact &&
            (!requestedRole || contact.role === requestedRole)
        )
      : null;

    return (
      requestedConnection ||
      connections.find((contact) =>
        matchesRequestAccount(contact, selectedContact)
      ) ||
      (!loading ? connections[0] : null) ||
      null
    );
  }, [connections, loading, searchParams, selectedContact]);

  // ----------------------------------
  // GET CONVERSATION MESSAGES
  // ----------------------------------

  const conversationMessages = useMemo(() => {
    if (!activeContact || !currentUser) return [];

    return messages
      .filter(
        (item) =>
          (matchesRequestAccount(
            item.from,
            currentUser
          ) &&
            matchesRequestAccount(
              item.to,
              activeContact
            )) ||
          (matchesRequestAccount(
            item.to,
            currentUser
          ) &&
            matchesRequestAccount(
              item.from,
              activeContact
            ))
      )
      .sort(
        (first, second) =>
          new Date(first.createdAt).getTime() -
          new Date(second.createdAt).getTime()
      );
  }, [messages, activeContact, currentUser]);

  // ----------------------------------
  // SEARCH CONNECTIONS
  // ----------------------------------

  const filteredConnections = useMemo(() => {
    return connections.filter((contact) =>
      (contact.name || "")
        .toLowerCase()
        .includes(searchText.toLowerCase())
    );
  }, [connections, searchText]);

  // ----------------------------------
  // GET LAST MESSAGE
  // ----------------------------------

  const getLastMessage = (contact) => {
    const contactMessages = messages.filter(
      (item) =>
        (matchesRequestAccount(
          item.from,
          currentUser
        ) &&
          matchesRequestAccount(item.to, contact)) ||
        (matchesRequestAccount(
          item.to,
          currentUser
        ) &&
          matchesRequestAccount(item.from, contact))
    );

    return contactMessages.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )[0];
  };

  // ----------------------------------
  // SEND MESSAGE
  // ----------------------------------

  const sendMessage = async (event) => {
    event.preventDefault();

    const text = messageText.trim();

    if (
      !text ||
      !activeContact ||
      !currentUser ||
      sending
    ) {
      return;
    }

    const connectedContact = connections.find(
      (contact) =>
        matchesRequestAccount(
          contact,
          activeContact
        )
    );

    if (!connectedContact) {
      alert(
        "Messages are only available for accepted connections."
      );
      return;
    }

    try {
      setSending(true);
      setError("");

      const { data } = await api.post("/messages", {
        recipientId: connectedContact.id,
        recipientRole: connectedContact.role,
        text,
      });

      if (!data.message) {
        throw new Error(
          "Server did not return the sent message."
        );
      }

      setMessages((previousMessages) =>
        mergeMessages(previousMessages, [data.message])
      );

      setMessageText("");
    } catch (err) {
      console.error("Unable to send message:", err);

      alert(
        err.response?.data?.message ||
          err.message ||
          "Your message could not be sent."
      );
    } finally {
      setSending(false);
    }
  };

  // ----------------------------------
  // SELECT CONTACT
  // ----------------------------------

  const handleSelectContact = (contact) => {
    setSelectedContact(contact);
    setSearchParams({
      contact: String(contact.id || contact.email || ""),
      role: contact.role || "",
    });
    setMessageText("");
    setShowMobileContacts(false);
  };

  // ----------------------------------
  // LOADING SCREEN
  // ----------------------------------

  if (loading) {
    return (
      <DashboardPageLayout title="Messages">
        <div className="messages-loading">
          <div className="spinner-border text-primary"></div>
          <p>Loading your conversations...</p>
        </div>
      </DashboardPageLayout>
    );
  }

  // ----------------------------------
  // MAIN UI
  // ----------------------------------

  return (
    <DashboardPageLayout title="Messages">

      <section
        className={`messages-page ${
          activeContact ? "has-active-contact" : ""
        } ${showMobileContacts ? "mobile-contacts-open" : ""}`}
      >

        {/* LEFT SIDEBAR */}

        <aside className="messages-sidebar">

          {/* SIDEBAR HEADER */}

          <div className="messages-sidebar-header">

            <div>
              <h4>{content.messages_title ?? "Messages"}</h4>
              <span>
                {connections.length} Connections
              </span>
            </div>

            <button
              type="button"
              className="message-icon-btn"
              title="New message"
              disabled={connections.length === 0}
              onClick={() => {
                if (connections.length > 0) {
                  handleSelectContact(connections[0]);
                }
              }}
            >
              <i className="bi bi-pencil-square"></i>
            </button>

          </div>

          {/* SEARCH */}

          <div className="messages-search">

            <i className="bi bi-search"></i>

            <input
              type="text"
              placeholder="Search conversations..."
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value)
              }
            />

            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText("")}
              >
                <i className="bi bi-x"></i>
              </button>
            )}

          </div>

          {/* CONNECTION HEADING */}

          <div className="messages-contact-heading">
            <span>ALL MESSAGES</span>
            <span>{filteredConnections.length}</span>
          </div>

          {/* CONNECTION LIST */}

          <div className="messages-contact-list">

            {filteredConnections.length > 0 ? (

              filteredConnections.map((contact, index) => {

                const lastMessage =
                  getLastMessage(contact);

                const isActive =
                  matchesRequestAccount(
                    contact,
                    activeContact
                  );

                return (

                  <button
                    key={
                      contact.id ||
                      contact.email ||
                      `${contact.name}-${index}`
                    }
                    type="button"
                    className={`message-contact ${
                      isActive ? "active" : ""
                    }`}
                    onClick={() =>
                      handleSelectContact(contact)
                    }
                  >

                    <div className="message-avatar">
                      {getInitials(contact.name)}
                      <span className="avatar-online"></span>
                    </div>

                    <div className="message-contact-info">

                      <div className="message-contact-top">

                        <h6>
                          {contact.name ||
                            "SkillSwap Member"}
                        </h6>

                        <span>
                          {lastMessage
                            ? formatTime(
                                lastMessage.createdAt
                              )
                            : ""}
                        </span>

                      </div>

                      <div className="message-contact-bottom">

                        <p>
                          {lastMessage
                            ? lastMessage.text
                            : "Start a conversation"}
                        </p>

                        {lastMessage &&
                          matchesRequestAccount(
                            lastMessage.from,
                            currentUser
                          ) && (
                            <i className="bi bi-check2-all message-seen"></i>
                          )}

                      </div>

                    </div>

                  </button>

                );
              })

            ) : (

              <div className="messages-empty-contact">
                <i className="bi bi-person-x"></i>
                <p>
                  {connections.length === 0
                    ? "No accepted connections yet"
                    : "No connections found"}
                </p>
              </div>

            )}

          </div>

        </aside>

        {/* RIGHT CHAT SECTION */}

        <main className="messages-chat">

          {error && (
            <div
              className="alert alert-danger m-3"
              role="alert"
            >
              {error}
            </div>
          )}

          {activeContact ? (

            <>

              {/* CHAT HEADER */}

              <div className="chat-header">

                <button
                  type="button"
                  className="mobile-chat-back"
                  onClick={() => setShowMobileContacts(true)}
                  aria-label="Back to conversations"
                  title="Back to conversations"
                >
                  <i className="bi bi-arrow-left" aria-hidden="true"></i>
                </button>

                <div className="chat-user-info">

                  <div className="message-avatar chat-header-avatar">
                    {getInitials(activeContact.name)}
                    <span className="avatar-online"></span>
                  </div>

                  <div>

                    <h5>
                      {activeContact.name ||
                        "SkillSwap Member"}
                    </h5>

                    <span>
                      <i className="bi bi-circle-fill"></i>
                      Connected on SkillSwap
                    </span>

                  </div>

                </div>

                <div className="chat-header-actions">

                  <button
                    type="button"
                    title="Audio call"
                    disabled
                  >
                    <i className="bi bi-telephone"></i>
                  </button>

                  <button
                    type="button"
                    title="Video call"
                    disabled
                  >
                    <i className="bi bi-camera-video"></i>
                  </button>

                  <button
                    type="button"
                    title="More options"
                  >
                    <i className="bi bi-three-dots"></i>
                  </button>

                </div>

              </div>

              {/* CHAT BODY */}

              <div className="chat-body">

                {conversationMessages.length > 0 ? (

                  <>

                    <div className="chat-date-divider">
                      <span>
                        {formatDate(
                          conversationMessages[
                            conversationMessages.length - 1
                          ].createdAt
                        )}
                      </span>
                    </div>

                    {conversationMessages.map(
                      (item, index) => {

                        const sentByCurrentUser =
                          matchesRequestAccount(
                            item.from,
                            currentUser
                          );

                        const previousMessage =
                          conversationMessages[index - 1];

                        const showDate =
                          previousMessage &&
                          formatDate(
                            previousMessage.createdAt
                          ) !==
                            formatDate(item.createdAt);

                        return (

                          <div
                            key={
                              item.id ||
                              item._id ||
                              `${item.createdAt}-${index}`
                            }
                          >

                            {showDate && (
                              <div className="chat-date-divider">
                                <span>
                                  {formatDate(item.createdAt)}
                                </span>
                              </div>
                            )}

                            <div
                              className={`chat-message-row ${
                                sentByCurrentUser
                                  ? "sent"
                                  : "received"
                              }`}
                            >

                              {!sentByCurrentUser && (
                                <div className="message-avatar chat-message-avatar">
                                  {getInitials(
                                    item.from?.name
                                  )}
                                </div>
                              )}

                              <div className="chat-message-content">

                                {!sentByCurrentUser && (
                                  <span className="chat-sender-name">
                                    {item.from?.name ||
                                      activeContact.name}
                                  </span>
                                )}

                                <div
                                  className={`chat-message-bubble ${
                                    sentByCurrentUser
                                      ? "sent-bubble"
                                      : "received-bubble"
                                  }`}
                                >
                                  <p>{item.text}</p>
                                </div>

                                <span className="chat-message-time">
                                  {formatTime(item.createdAt)}
                                </span>

                              </div>

                              {sentByCurrentUser && (
                                <div className="message-avatar chat-message-avatar">
                                  {getInitials(
                                    currentUser?.name
                                  )}
                                </div>
                              )}

                            </div>

                          </div>

                        );
                      }
                    )}

                  </>

                ) : (

                  <div className="chat-empty-state">

                    <div className="chat-empty-icon">
                      <i className="bi bi-chat-heart"></i>
                    </div>

                    <h4>Start a conversation</h4>

                    <p>
                      Say hello to{" "}
                      {activeContact.name ||
                        "your connection"}.
                      Start sharing ideas and learning together!
                    </p>

                  </div>

                )}

              </div>

              {/* MESSAGE INPUT AREA */}

              <form
                className="chat-input-area"
                onSubmit={sendMessage}
              >

                <div className="chat-input-wrapper">

                  <input
                    type="text"
                    placeholder={`Message ${
                      activeContact.name ||
                      "your connection"
                    }...`}
                    value={messageText}
                    onChange={(event) =>
                      setMessageText(event.target.value)
                    }
                    disabled={sending}
                    autoComplete="off"
                  />

                  <button
                    type="submit"
                    className="chat-send-btn"
                    disabled={
                      !messageText.trim() || sending
                    }
                  >

                    {sending ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm"
                          role="status"
                        ></span>
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send-fill"></i>
                        <span>Send</span>
                      </>
                    )}

                  </button>

                </div>

                <span className="chat-input-hint">
                  <i className="bi bi-info-circle"></i>
                  Press Enter or click Send to share your message
                </span>

              </form>

            </>

          ) : (

            /* NO CONTACT SELECTED */

            <div className="chat-welcome">

              <div className="chat-welcome-icon">
                <i className="bi bi-chat-dots"></i>
              </div>

              <h3>{content.messages_welcome_heading ?? "Your Messages"}</h3>

              <p>
                {content.messages_welcome_description ??
                  "Select a connection from the sidebar to start chatting and sharing knowledge."}
              </p>

              {connections.length === 0 && (
                <span>
                  Accept a connection request to start messaging.
                </span>
              )}

            </div>

          )}

        </main>

      </section>

    </DashboardPageLayout>
  );
}

export default Messages;
