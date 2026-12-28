
import React from "react";
import { useCallManager } from "../components/CallManager";

const CallButtons = ({ person }) => {
  const { startCall } = useCallManager();

  const handleCall = (type) => {
    if (!person?._id && !person?.id) {
      alert("User ID not found");
      return;
    }

    if (!person?.role) {
      alert("User role not found");
      return;
    }

    startCall({
      id: person.id || person._id,
      role: person.role,
      name: person.name || person.fullName || "SkillSwap User",
      type,
    });
  };

  return (
    <div className="d-flex gap-2">
      <button
        type="button"
        className="btn btn-outline-primary"
        onClick={() => handleCall("audio")}
      >
        <i className="bi bi-telephone-fill me-2"></i>
        Audio Call
      </button>

      <button
        type="button"
        className="btn btn-primary"
        onClick={() => handleCall("video")}
      >
        <i className="bi bi-camera-video-fill me-2"></i>
        Video Call
      </button>
    </div>
  );
};

export default CallButtons;
