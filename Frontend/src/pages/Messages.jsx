import { useState } from "react";
import DashboardPageLayout from "../components/DashboardPageLayout";

function Messages() {
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [message, setMessage] = useState("");
  const [chats, setChats] = useState([
    {
      id: 1,
      name: "Rahul Sharma",
      messages: ["Hi! I want to learn React."],
    },
    {
      id: 2,
      name: "Priya Patel",
      messages: ["Hello! Can you teach me JavaScript?"],
    },
  ]);

  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedMessage) return;

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === selectedMessage.id
          ? { ...chat, messages: [...chat.messages, message.trim()] }
          : chat
      )
    );

    setMessage("");
  };

  return (
    <DashboardPageLayout title="Messages">
      <section className="dashboard-panel">
        <h5 className="mb-3">Your Conversations</h5>

        <div className="d-flex flex-wrap gap-2 mb-4">
          {chats.map((chat) => (
            <button
              key={chat.id}
              className={`btn ${
                selectedMessage?.id === chat.id
                  ? "btn-primary"
                  : "btn-outline-primary"
              }`}
              onClick={() => setSelectedMessage(chat)}
            >
              <i className="bi bi-person-circle me-2"></i>
              {chat.name}
            </button>
          ))}
        </div>

        {selectedMessage ? (
          <>
            <h6>{selectedMessage.name}</h6>

            <div className="border rounded p-3 mb-3">
              {chats
                .find((chat) => chat.id === selectedMessage.id)
                ?.messages.map((item, index) => (
                  <p key={index} className="bg-light rounded p-2 mb-2">
                    {item}
                  </p>
                ))}
            </div>

            <form onSubmit={sendMessage} className="d-flex gap-2">
              <input
                className="form-control"
                placeholder="Write a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <button className="btn btn-primary" type="submit">
                Send
              </button>
            </form>
          </>
        ) : (
          <p>Select a conversation to view messages.</p>
        )}
      </section>
    </DashboardPageLayout>
  );
}

export default Messages;