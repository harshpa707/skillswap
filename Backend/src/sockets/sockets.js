
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import LearningSession from "../models/LearningSession.js";
import SessionMessage from "../models/SessionMessage.js";
import CallHistory from "../models/CallHistory.js";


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
    socket.join(`user:${role}:${id}`);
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
    socket.on("rtc:offer", ({ sessionId, offer }) => {
      if (!socket.rooms.has(sessionRoom(sessionId))) return;

      socket.to(sessionRoom(sessionId)).emit(
        "rtc:offer",
        { offer, from: id }
      );
    });
    socket.on("rtc:answer", ({ sessionId, answer }) => {
      if (!socket.rooms.has(sessionRoom(sessionId))) return;

      socket.to(sessionRoom(sessionId)).emit(
        "rtc:answer",
        { answer, from: id }
      );
    });
    socket.on("rtc:ice-candidate", ({ sessionId, candidate }) => {
      if (!socket.rooms.has(sessionRoom(sessionId))) return;

      socket.to(sessionRoom(sessionId)).emit(
        "rtc:ice-candidate",
        { candidate, from: id }
      );
    });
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

// Start outgoing call and save history
socket.on("call:invite", async ({ callId, to, type }) => {
  try {
    if (
      !callId ||
      !to?.id ||
      !to?.role ||
      !["student", "teacher"].includes(
        String(to.role).toLowerCase()
      )
    ) return;

    const targetRole = String(to.role).toLowerCase();

    if (targetRole === role || String(to.id) === String(id)) return;

    const callType = type === "audio" ? "audio" : "video";

    const history = await CallHistory.create({
      callId,
      callerId: String(id),
      callerRole: role,
      receiverId: String(to.id),
      receiverRole: targetRole,
      callType,
      status: "ringing",
      startedAt: new Date(),
    });

    socket.join(directCallRoom(callId));

    io.to(getUserRoom(to.id, targetRole)).emit("call:incoming", {
      callId,
      type: callType,
      from: { id: String(id), role },
      to: { id: String(to.id), role: targetRole },
    });

    // Mark missed if receiver does not answer within 45 seconds
    const timer = setTimeout(async () => {
      try {
        const updated = await CallHistory.findOneAndUpdate(
          { callId, status: "ringing" },
          {
            $set: {
              status: "missed",
              endedAt: new Date(),
              duration: 0,
            },
          },
          { returnDocument: "after" }
        );

        if (updated) {
          io.to(getUserRoom(id, role)).emit("call:missed", {
            callId,
            status: "missed",
          });

          io.to(getUserRoom(to.id, targetRole)).emit("call:missed", {
            callId,
            status: "missed",
          });

          io.to(directCallRoom(callId)).emit("call:ended", {
            callId,
            reason: "missed",
          });
        }
      } catch (error) {
        console.error("Missed call update error:", error);
      } finally {
        callTimers.delete(callId);
      }
    }, CALL_RING_TIMEOUT);

    callTimers.set(callId, timer);

    console.log(`Call invitation: ${role} -> ${targetRole}`);
  } catch (error) {
    console.error("Call invite error:", error);
  }
});

// Receiver accepts call
socket.on("call:accept", async ({ callId }) => {
  try {
    if (!callId) return;

    const history = await CallHistory.findOne({
      callId,
      receiverId: String(id),
      receiverRole: role,
      status: "ringing",
    });

    if (!history) return;

    const timer = callTimers.get(callId);
    if (timer) clearTimeout(timer);
    callTimers.delete(callId);

    history.status = "ongoing";
    history.acceptedAt = new Date();
    await history.save();

    socket.join(directCallRoom(callId));

    socket.to(directCallRoom(callId)).emit("call:accepted", {
      callId,
      acceptedBy: { id: String(id), role },
    });
  } catch (error) {
    console.error("Call accept error:", error);
  }
});

// Receiver rejects call
socket.on("call:reject", async ({ callId }) => {
  try {
    if (!callId) return;

    const history = await CallHistory.findOneAndUpdate(
      {
        callId,
        receiverId: String(id),
        receiverRole: role,
        status: "ringing",
      },
      {
        $set: {
          status: "rejected",
          endedAt: new Date(),
          duration: 0,
        },
      },
      { returnDocument: "after" }
    );

    if (!history) return;

    const timer = callTimers.get(callId);
    if (timer) clearTimeout(timer);
    callTimers.delete(callId);

    io.to(directCallRoom(callId)).emit("call:rejected", {
      callId,
      rejectedBy: { id: String(id), role },
    });

    io.to(
      getUserRoom(history.callerId, history.callerRole)
    ).emit("call:rejected", {
      callId,
      rejectedBy: { id: String(id), role },
    });
  } catch (error) {
    console.error("Call reject error:", error);
  }
});

// End active call or cancel outgoing call
socket.on("call:end", async ({ callId }) => {
  try {
    if (!callId) return;

    const history = await CallHistory.findOne({
      callId,
      $or: [
        { callerId: String(id), callerRole: role },
        { receiverId: String(id), receiverRole: role },
      ],
      status: { $in: ["ringing", "ongoing"] },
    });

    if (!history) return;

    const now = new Date();
    const wasOngoing = history.status === "ongoing";

    history.status = wasOngoing ? "completed" : "cancelled";
    history.endedAt = now;
    history.duration = wasOngoing && history.acceptedAt
      ? Math.max(
          0,
          Math.floor((now - history.acceptedAt) / 1000)
        )
      : 0;

    await history.save();

    const timer = callTimers.get(callId);
    if (timer) clearTimeout(timer);
    callTimers.delete(callId);

    socket.to(directCallRoom(callId)).emit("call:ended", {
      callId,
      reason: history.status,
    });

    // Also notify both users in case one has not joined the call room
    io.to(getUserRoom(history.callerId, history.callerRole)).emit(
      "call:ended",
      { callId, reason: history.status }
    );

    io.to(getUserRoom(history.receiverId, history.receiverRole)).emit(
      "call:ended",
      { callId, reason: history.status }
    );

    socket.leave(directCallRoom(callId));
  } catch (error) {
    console.error("Call end error:", error);
  }
});

// WebRTC signaling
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
