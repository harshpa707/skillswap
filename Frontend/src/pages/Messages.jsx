
import { useEffect, useMemo, useState } from "react";
import DashboardPageLayout from "../components/DashboardPageLayout";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import {
  getAcceptedConnections,
  matchesRequestAccount,
} from "../utils/skillRequests";


// Get initials from name
const getInitials = (name = "User") => {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

// Format message time
const formatTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Format date
const formatDate = (date) => {
  if (!date) return "";

  const messageDate = new Date(date);

  if (messageDate.toDateString() === new Date().toDateString()) {
    return "Today";
  }

  return messageDate.toLocaleDateString([], {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

function Messages() {
  const { user: currentUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");

  const [selectedContact, setSelectedContact] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([api.get("/requests"), api.get("/messages")])
      .then(([requestsResponse, messagesResponse]) => {
        if (ignore) return;
        setRequests(requestsResponse.data.requests);
        setMessages(messagesResponse.data.messages);
        setError("");
      })
      .catch((requestError) => {
        console.error("Unable to load messages:", requestError);
        if (!ignore) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your conversations."
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Accepted connections
  const connections = useMemo(
    () => getAcceptedConnections(requests, currentUser),
    [currentUser, requests]
  );

  // Active contact
  const activeContact =
    connections.find((contact) =>
      matchesRequestAccount(contact, selectedContact)
    ) || null;

  // Conversation messages
  const conversationMessages = useMemo(
    () =>
      activeContact
        ? messages
            .filter(
              (item) =>
                (matchesRequestAccount(item.from, currentUser) &&
                  matchesRequestAccount(item.to, activeContact)) ||
                (matchesRequestAccount(item.to, currentUser) &&
                  matchesRequestAccount(item.from, activeContact))
            )
            .sort(
              (first, second) =>
                new Date(first.createdAt).getTime() -
                new Date(second.createdAt).getTime()
            )
        : [],
    [activeContact, currentUser, messages]
  );

  // Search connections
  const filteredConnections = useMemo(() => {
    return connections.filter((contact) =>
      (contact.name || "")
        .toLowerCase()
        .includes(searchText.toLowerCase())
    );
  }, [connections, searchText]);

  // Get latest message for contact
  const getLastMessage = (contact) => {
    const contactMessages = messages.filter(
      (item) =>
        (matchesRequestAccount(item.from, currentUser) &&
          matchesRequestAccount(item.to, contact)) ||
        (matchesRequestAccount(item.to, currentUser) &&
          matchesRequestAccount(item.from, contact))
    );

    return contactMessages[contactMessages.length - 1];
  };

  const sendMessage = async (event) => {
    event.preventDefault();

    const text = messageText.trim();
    const sender = currentUser;

    if (!text || !selectedContact || !sender) return;

    const connectedContact = getAcceptedConnections(
      requests,
      sender
    ).find((contact) => matchesRequestAccount(contact, selectedContact));

    if (!connectedContact) {
      setSelectedContact(null);

      alert("Messages are only available for accepted connections.");
      return;
    }

    try {
      const { data } = await api.post("/messages", {
        recipientId: connectedContact.id,
        recipientRole: connectedContact.role,
        text,
      });
      setMessages((current) => [...current, data.message]);
      setMessageText("");
    } catch (error) {
      console.error("Unable to send message:", error);
      alert(
        error.response?.data?.message ||
          "Your message could not be sent. Please try again."
      );
    }
  };

  return (
    <DashboardPageLayout title="Messages">

      <section className="messages-page">
        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        {/* LEFT SIDEBAR */}
        <aside className="messages-sidebar">

          <div className="messages-sidebar-header">
            <div>
              <h4>Messages</h4>
              <span>{connections.length} Connections</span>
            </div>

            <button
              type="button"
              className="message-icon-btn"
              title="New message"
              onClick={() => {
                if (connections.length > 0) {
                  setSelectedContact(connections[0]);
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
              onChange={(event) => setSearchText(event.target.value)}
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

          {/* CONNECTION LIST */}
          <div className="messages-contact-heading">
            <span>ALL MESSAGES</span>
            <span>{connections.length}</span>
          </div>

          <div className="messages-contact-list">

            {filteredConnections.length > 0 ? (
              filteredConnections.map((contact, index) => {
                const lastMessage = getLastMessage(contact);

                const isActive = matchesRequestAccount(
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
                    onClick={() => setSelectedContact(contact)}
                  >

                    <div className="message-avatar">
                      {getInitials(contact.name)}
                      <span className="avatar-online"></span>
                    </div>

                    <div className="message-contact-info">

                      <div className="message-contact-top">
                        <h6>
                          {contact.name || "SkillSwap Member"}
                        </h6>

                        <span>
                          {lastMessage
                            ? formatTime(lastMessage.createdAt)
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
                <p>No connections found</p>
              </div>
            )}

          </div>
        </aside>

        {/* RIGHT CHAT SECTION */}
        <main className="messages-chat">

          {activeContact ? (
            <>

              {/* CHAT HEADER */}
              <div className="chat-header">

                <div className="chat-user-info">

                  <div className="message-avatar chat-header-avatar">
                    {getInitials(activeContact.name)}
                    <span className="avatar-online"></span>
                  </div>

                  <div>
                    <h5>
                      {activeContact.name || "SkillSwap Member"}
                    </h5>

                    <span>
                      <i className="bi bi-circle-fill"></i>
                      Connected on SkillSwap
                    </span>
                  </div>

                </div>

                <div className="chat-header-actions">

                  <button type="button" title="Audio call">
                    <i className="bi bi-telephone"></i>
                  </button>

                  <button type="button" title="Video call">
                    <i className="bi bi-camera-video"></i>
                  </button>

                  <button type="button" title="More options">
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

                    {conversationMessages.map((item, index) => {
                      const sentByCurrentUser =
                        matchesRequestAccount(item.from, currentUser);

                      const previousMessage =
                        conversationMessages[index - 1];

                      const showDate =
                        previousMessage &&
                        formatDate(previousMessage.createdAt) !==
                          formatDate(item.createdAt);

                      return (
                        <div key={item.id}>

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
                                {getInitials(item.from.name)}
                              </div>
                            )}

                            <div className="chat-message-content">

                              {!sentByCurrentUser && (
                                <span className="chat-sender-name">
                                  {item.from.name}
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
                                {getInitials(currentUser?.name)}
                              </div>
                            )}

                          </div>

                        </div>
                      );
                    })}
                  </>
                ) : (
                  <div className="chat-empty-state">
                    <div className="chat-empty-icon">
                      <i className="bi bi-chat-heart"></i>
                    </div>

                    <h4>Start a conversation</h4>

                    <p>
                      Say hello to {activeContact.name || "your connection"}.
                      Start sharing ideas and learning together!
                    </p>
                  </div>
                )}

              </div>

              {/* MESSAGE INPUT */}
              <form
                className="chat-input-area"
                onSubmit={sendMessage}
              >

                <div className="chat-input-wrapper">

                  <input
                    type="text"
                    placeholder={`Message ${activeContact.name || "your connection"}...`}
                    value={messageText}
                    onChange={(event) =>
                      setMessageText(event.target.value)
                    }
                  />

                  <button
                    type="submit"
                    className="chat-send-btn"
                    disabled={!messageText.trim()}
                  >
                    <i className="bi bi-send-fill"></i>
                    <span>Send</span>
                  </button>

                </div>

                <span className="chat-input-hint">
                  <i className="bi bi-info-circle"></i>
                  Press Send to share your message
                </span>

              </form>

            </>
          ) : (

            /* NO CONTACT SELECTED */
            <div className="chat-welcome">

              <div className="chat-welcome-icon">
                <i className="bi bi-chat-dots"></i>
              </div>

              <h3>Your Messages</h3>

              <p>
                Select a connection from the sidebar to start
                chatting and sharing knowledge.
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
