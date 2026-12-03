import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { RiMessage2Line } from "react-icons/ri";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import {
  getPendingReceivedRequests,
  matchesRequestAccount,
} from "../utils/skillRequests";

function DashboardTopbar() {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { user: currentUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([api.get("/requests"), api.get("/messages")])
      .then(([requestsResponse, messagesResponse]) => {
        if (ignore) return;
        setRequests(requestsResponse.data.requests);
        setMessages(messagesResponse.data.messages);
      })
      .catch((error) => {
        console.error("Unable to load dashboard notifications:", error);
        if (!ignore) {
          setDataError(
            error.response?.data?.message ||
              "Unable to load dashboard notifications."
          );
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const notificationItems = useMemo(() => {
    const requestNotifications = getPendingReceivedRequests(
      requests,
      currentUser
    ).map((request) => ({
      id: `request-${request.id}`,
      title: "New skill request",
      sender: request.from?.name || "A SkillSwap member",
      message: `Requested ${request.skill || "a skill"}.`,
      icon: "bi-envelope-paper",
      path: "/requests",
      createdAt: request.createdAt,
    }));

    const messageNotifications = messages
      .filter((message) => matchesRequestAccount(message.to, currentUser))
      .map((message) => ({
        id: `message-${message.id}`,
        title: "New message",
        sender: message.from?.name || "A SkillSwap member",
        message: message.text || "Sent you a message.",
        icon: "bi-chat-dots",
        path: "/messages",
        createdAt: message.createdAt,
      }));

    return [...requestNotifications, ...messageNotifications].sort(
      (first, second) =>
        new Date(second.createdAt || 0).getTime() -
        new Date(first.createdAt || 0).getTime()
    );
  }, [currentUser, messages, requests]);

  return (
    <header className="dashboard-topbar container">
      <div className="dashboard-search">
        <i className="bi bi-search"></i>
        <input type="text" placeholder="Search skills..." />
      </div>

      <div className="topbar-actions">
        <Link
          to="/messages"
          className="notification-btn"
          title="Messages"
          aria-label="Messages"
        >
          <RiMessage2Line />
        </Link>

        <Link
          to="/requests"
          className="notification-btn"
          title="Requests"
          aria-label="Requests"
        >
          <i className="bi bi-envelope-paper" aria-hidden="true"></i>
        </Link>

        <div className="notification-wrapper">
          <button
            type="button"
            className="notification-btn"
            onClick={() => setNotificationsOpen((isOpen) => !isOpen)}
            title="Notifications"
            aria-label={`Notifications: ${notificationItems.length}`}
            aria-expanded={notificationsOpen}
            aria-controls="dashboard-notifications"
          >
            <i className="bi bi-bell"></i>
            {notificationItems.length > 0 && (
              <span className="notification-count">
                {notificationItems.length}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div
              className="notification-dropdown"
              id="dashboard-notifications"
              role="region"
              aria-label="Notifications"
            >
              <div className="notification-dropdown-header">
                <strong>Notifications</strong>
                <span>{notificationItems.length}</span>
              </div>

              {dataError ? (
                <p className="notification-empty" role="alert">{dataError}</p>
              ) : notificationItems.length > 0 ? (
                notificationItems.map((notification) => (
                  <Link
                    key={notification.id}
                    to={notification.path}
                    className="notification-item"
                    onClick={() => setNotificationsOpen(false)}
                  >
                    <i
                      className={`bi ${notification.icon}`}
                      aria-hidden="true"
                    ></i>
                    <span className="notification-item-content">
                      <strong>{notification.title}</strong>
                      <span>
                        From: <strong>{notification.sender}</strong>
                      </span>
                      <span>{notification.message}</span>
                      {notification.createdAt && (
                        <small>
                          {new Date(notification.createdAt).toLocaleString()}
                        </small>
                      )}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="notification-empty">No new notifications.</p>
              )}
            </div>
          )}
        </div>

        <Link
          to="/settings"
          className="notification-btn"
          title="Settings"
          aria-label="Settings"
        >
          <i className="bi bi-gear" aria-hidden="true"></i>
        </Link>

        <Link to="/explore" className="topbar-add-btn" title="Explore skills">
          <i className="bi bi-plus-lg"></i>
        </Link>
      </div>
    </header>
  );
}

export default DashboardTopbar;
