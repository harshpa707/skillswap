
import { useEffect, useState } from "react";
import DirectCall from "../video/DirectCall";

function CallManager({ socket, currentUser, children }) {
  const [activeCall, setActiveCall] = useState(null);

  useEffect(() => {
    if (!socket) return;

    const handleIncomingCall = (data) => {
      console.log("Incoming call:", data);

      setActiveCall({
        ...data,
        direction: "incoming",
      });
    };

    socket.on("call:incoming", handleIncomingCall);

    return () => {
      socket.off("call:incoming", handleIncomingCall);
    };
  }, [socket]);

  return (
    <>
      {children}

      {activeCall && (
        <DirectCall
          call={activeCall}
          currentUser={currentUser}
          socket={socket}
          onClose={() => setActiveCall(null)}
        />
      )}
    </>
  );
}

export default CallManager;
