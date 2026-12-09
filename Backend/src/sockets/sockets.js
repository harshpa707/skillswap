
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { modelForRole, normalizeRole } from "../utils/accounts.js";

const activeSocketsByUser = new Map();

const getPresenceKey = (id, role) =>
  `${normalizeRole(role)}:${String(id)}`;

export const isUserOnline = (id, role) =>
  activeSocketsByUser.has(getPresenceKey(id, role));

async function updateLastSeen(id, role) {
  const Model = modelForRole(role);
  if (!Model) return;

  try {
    await Model.updateOne({ _id: id }, { lastSeen: new Date() });
  } catch (error) {
    console.error("Unable to update user last-seen time:", error);
  }
}

// Parse browser cookie header without external package
const parseCookies = (cookieHeader = "") => {
  const cookies = {};

  cookieHeader.split(";").forEach((item) => {
    const separatorIndex = item.indexOf("=");

    if (separatorIndex === -1) return;

    const key = item.slice(0, separatorIndex).trim();
    const value = item.slice(separatorIndex + 1).trim();

    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  });

  return cookies;
};

export const getUserRoom = (id, role) => {
  return `user:${role}:${id}`;
};

export const initializeSocket = (server, allowedOrigins) => {
  const io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        callback(new Error(`Socket CORS blocked: ${origin}`));
      },
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  // JWT cookie authentication
  io.use((socket, next) => {
    try {
      const cookies = parseCookies(
        socket.handshake.headers.cookie || ""
      );

      const token = cookies.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const id = decoded.id;
      const role = normalizeRole(decoded.role);

      if (!id || !["student", "teacher"].includes(role)) {
        return next(new Error("Invalid user"));
      }

      socket.user = {
        id: String(id),
        role,
      };

      next();
    } catch (error) {
      console.error("Socket authentication error:", error.message);
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const { id, role } = socket.user;
    const presenceKey = getPresenceKey(id, role);
    const activeSockets = activeSocketsByUser.get(presenceKey) || new Set();
    activeSockets.add(socket.id);
    activeSocketsByUser.set(presenceKey, activeSockets);
    const room = getUserRoom(id, role);

    socket.join(room);
    void updateLastSeen(id, role);

    console.log(`User connected: ${id} (${role})`);

    socket.on("disconnect", () => {
      const currentSockets = activeSocketsByUser.get(presenceKey);
      currentSockets?.delete(socket.id);

      if (currentSockets?.size === 0) {
        activeSocketsByUser.delete(presenceKey);
        void updateLastSeen(id, role);
      }

      console.log(`User disconnected: ${id} (${role})`);
    });
  });

  return io;
};
