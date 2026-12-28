
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "../auth/useAuth";
import DirectCall from "./DirectCall";

const CallManagerContext = createContext(null);

export const useCallManager = () => {
  const context = useContext(CallManagerContext);

  if (!context) {
    throw new Error(
      "useCallManager must be used inside CallManagerProvider"
    );
  }

  return context;
};

export const CallManagerProvider = ({ children }) => {
  const { user, connectSocket } = useAuth();

  const [socket, setSocket] = useState(null);
  const [activeCall, setActiveCall] = useState(null);

  // Existing AuthProvider socket connection use karo
  useEffect(() => {
    if (!user || !connectSocket) return;

    const connection = connectSocket();

    if (!connection) return;

    setSocket(connection);

    return () => {
      setSocket(null);
    };
  }, [user?.id, user?._id, user?.role, connectSocket]);

  // Incoming call listener
  useEffect(() => {
    if (!socket) return;

    const handleIncomingCall = (data) => {
      console.log("Incoming call received:", data);

      if (activeCall) {
        console.warn("Another call is already active");
        return;
      }

      setActiveCall({
        ...data,
        direction: "incoming",
      });
    };

    socket.on("call:incoming", handleIncomingCall);

    return () => {
      socket.off("call:incoming", handleIncomingCall);
    };
  }, [socket, activeCall]);

  // Start outgoing call
  const startCall = useCallback(
    ({ id, role, type = "video", name = "SkillSwap User" }) => {
      if (!socket?.connected) {
        console.error("Socket is not connected");
        return false;
      }

      if (!id || !role) {
        console.error("Receiver ID and role are required");
        return false;
      }

      if (activeCall) {
        console.warn("A call is already active");
        return false;
      }

      if (user?.id === id || user?._id === id) {
        console.warn("You cannot call yourself");
        return false;
      }

      const callId = crypto.randomUUID();

      setActiveCall({
        callId,
        type,
        direction: "outgoing",
        to: {
          id: String(id),
          role: String(role).toLowerCase(),
          name,
        },
      });

      return true;
    },
    [socket, activeCall, user]
  );

  // Close call UI
  const closeCall = useCallback(() => {
    setActiveCall(null);
  }, []);

  const value = {
    startCall,
    activeCall,
    socket,
  };

  return (
    <CallManagerContext.Provider value={value}>
      {children}

      {activeCall && socket && (
        <DirectCall
          call={activeCall}
          currentUser={user}
          socket={socket}
          onClose={closeCall}
        />
      )}
    </CallManagerContext.Provider>
  );
};
