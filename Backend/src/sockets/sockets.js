
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { normalizeRole } from "../utils/accounts.js";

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

    const room = getUserRoom(id, role);

    socket.join(room);

    console.log(`User connected: ${id} (${role})`);

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${id} (${role})`);
    });
  });

  return io;
};
