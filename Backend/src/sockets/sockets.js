
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import LearningSession from "../models/LearningSession.js";
import SessionMessage from "../models/SessionMessage.js";

const sessionRoom = (id) => `session:${id}`;
const activeSocketsByUser = new Map();

const getPresenceKey = (id, role) =>
  `${String(role).toLowerCase()}:${String(id)}`;

export const isUserOnline = (id, role) =>
  activeSocketsByUser.has(getPresenceKey(id, role));

export const getUserRoom = (id, role) =>
  `user:${String(role).toLowerCase()}:${String(id)}`;

function getToken(cookieHeader = "") {
  const token = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith("token="));

  return token ? decodeURIComponent(token.substring(6)) : null;
}

export function initializeSocket(server, allowedOrigins) {
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  // Existing HttpOnly JWT cookie authentication
  io.use((socket, next) => {
    try {
      const token = getToken(
        socket.handshake.headers.cookie
      );

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      socket.user = {
        id: decoded.id,
        role: String(decoded.role).toLowerCase(),
      };

      if (!["student", "teacher"].includes(socket.user.role)) {
        return next(new Error("Invalid role"));
      }

      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const { id, role } = socket.user;
    const presenceKey = getPresenceKey(id, role);
    const activeSockets = activeSocketsByUser.get(presenceKey) || new Set();
    activeSockets.add(socket.id);
    activeSocketsByUser.set(presenceKey, activeSockets);

    // Preserve existing private user room
    socket.join(`user:${role}:${id}`);

    // Join booked session
    socket.on("session:join", async ({ sessionId }, callback) => {
      try {
        if (!sessionId) throw new Error("Session ID required");

        const session = await LearningSession.findById(sessionId);

        if (!session) throw new Error("Session not found");

        const authorized =
          (role === "student" &&
            String(session.studentId) === String(id)) ||
          (role === "teacher" &&
            String(session.teacherId) === String(id));

        if (!authorized) throw new Error("Access denied");

        if (session.status !== "Confirmed") {
          throw new Error("Session is not confirmed");
        }

        const room = sessionRoom(sessionId);
        const peerPresent =
          (io.sockets.adapter.rooms.get(room)?.size || 0) > 0;

        socket.join(room);

        socket.to(room).emit(
          "session:user-joined",
          { userId: id, role }
        );

        callback?.({ success: true, peerPresent });
      } catch (error) {
        callback?.({
          success: false,
          message: error.message,
        });
      }
    });

    // WebRTC offer
    socket.on("rtc:offer", ({ sessionId, offer }) => {
      if (!socket.rooms.has(sessionRoom(sessionId))) return;

      socket.to(sessionRoom(sessionId)).emit(
        "rtc:offer",
        { offer, from: id }
      );
    });

    // WebRTC answer
    socket.on("rtc:answer", ({ sessionId, answer }) => {
      if (!socket.rooms.has(sessionRoom(sessionId))) return;

      socket.to(sessionRoom(sessionId)).emit(
        "rtc:answer",
        { answer, from: id }
      );
    });

    // ICE candidates
    socket.on("rtc:ice-candidate", ({ sessionId, candidate }) => {
      if (!socket.rooms.has(sessionRoom(sessionId))) return;

      socket.to(sessionRoom(sessionId)).emit(
        "rtc:ice-candidate",
        { candidate, from: id }
      );
    });

    // Live session chat
    socket.on("session:chat", async ({ sessionId, text }, callback) => {
      try {
        if (!socket.rooms.has(sessionRoom(sessionId))) {
          throw new Error("Join the session first");
        }

        const messageText = String(text || "").trim();

        if (!messageText || messageText.length > 3000) {
          throw new Error("Invalid message");
        }

        const message = await SessionMessage.create({
          sessionId,
          senderId: id,
          senderRole: role,
          senderName: role === "teacher" ? "Teacher" : "Student",
          text: messageText,
        });

        const payload = {
          _id: message._id,
          senderId: id,
          senderRole: role,
          senderName: message.senderName,
          text: message.text,
          createdAt: message.createdAt,
        };

        io.to(sessionRoom(sessionId)).emit(
          "session:new-message",
          payload
        );

        callback?.({ success: true });
      } catch (error) {
        callback?.({
          success: false,
          message: error.message,
        });
      }
    });

    socket.on("session:leave", ({ sessionId }) => {
      socket.leave(sessionRoom(sessionId));

      socket.to(sessionRoom(sessionId)).emit(
        "session:user-left",
        { userId: id }
      );
    });

    const directCallRoom = (callId) => `call:${callId}`;

    socket.on("call:invite", ({ callId, to, type, callerName }) => {
      if (
        !callId ||
        !to?.id ||
        !to?.role ||
        !["student", "teacher"].includes(String(to.role).toLowerCase())
      ) {
        return;
      }

      const targetRole = String(to.role).toLowerCase();
      io.to(getUserRoom(to.id, targetRole)).emit("call:incoming", {
        callId,
        type: type === "audio" ? "audio" : "video",
        to: { id: String(to.id), role: targetRole },
        from: {
          id: String(id),
          role,
          name: callerName || (role === "teacher" ? "Teacher" : "Student"),
        },
      });
    });

    socket.on("call:join", ({ callId }, callback) => {
      if (!callId) {
        callback?.({ success: false, message: "Invalid call ID" });
        return;
      }

      socket.join(directCallRoom(callId));
      callback?.({ success: true });
    });

    socket.on("call:accept", ({ callId }) => {
      if (!callId) return;
      socket.join(directCallRoom(callId));
      socket.to(directCallRoom(callId)).emit("call:accepted", {
        callId,
        acceptedBy: { id: String(id), role },
      });
    });

    socket.on("call:reject", ({ callId, to }) => {
      if (!callId) return;
      socket.to(directCallRoom(callId)).emit("call:rejected", {
        callId,
        rejectedBy: { id: String(id), role },
      });
      if (to?.id && to?.role) {
        io.to(getUserRoom(to.id, String(to.role).toLowerCase()))
          .emit("call:rejected", {
            callId,
            rejectedBy: { id: String(id), role },
          });
      }
    });

    socket.on("call:end", ({ callId }) => {
      if (!callId) return;
      socket.to(directCallRoom(callId)).emit("call:ended", { callId });
      socket.leave(directCallRoom(callId));
    });

    socket.on("call:rtc-offer", ({ callId, offer }) => {
      if (!callId || !socket.rooms.has(directCallRoom(callId))) return;
      socket.to(directCallRoom(callId)).emit("call:rtc-offer", {
        callId,
        offer,
        from: { id: String(id), role },
      });
    });

    socket.on("call:rtc-answer", ({ callId, answer }) => {
      if (!callId || !socket.rooms.has(directCallRoom(callId))) return;
      socket.to(directCallRoom(callId)).emit("call:rtc-answer", {
        callId,
        answer,
        from: { id: String(id), role },
      });
    });

    socket.on("call:rtc-ice-candidate", ({ callId, candidate }) => {
      if (!callId || !socket.rooms.has(directCallRoom(callId))) return;
      socket.to(directCallRoom(callId)).emit("call:rtc-ice-candidate", {
        callId,
        candidate,
        from: { id: String(id), role },
      });
    });

    socket.on("disconnect", () => {
      const currentSockets = activeSocketsByUser.get(presenceKey);
      currentSockets?.delete(socket.id);
      if (currentSockets?.size === 0) {
        activeSocketsByUser.delete(presenceKey);
      }

      console.log(`${role} disconnected: ${id}`);
    });
  });

  return io;
}
