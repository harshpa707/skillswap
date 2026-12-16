
import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import env from "./config/env.js";
import adminRoutes from "./routes/adminRoutes.js";
import siteContentRoutes from "./routes/siteContentRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import sessionChatRoutes from "./routes/sessionChatRoutes.js";
import streamRoutes from "./routes/streamRoutes.js";
import { initializeSocket } from "./sockets/sockets.js";
import callHistoryRoutes from "./routes/callHistoryRoutes.js";
const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://skillswap-three-sigma.vercel.app",
  ...(env.CLIENT_URL || "")
    .split(",")
    .map((url) => {
      try {
        return new URL(url.trim()).origin;
      } catch {
        return null;
      }
    })
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "4mb" }));
app.use(cookieParser());


app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/content", siteContentRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/session-chat", sessionChatRoutes);
app.use("/api/stream", streamRoutes);
app.use("/api/call-history", callHistoryRoutes);
app.use("/api/calls", callHistoryRoutes);
const server = http.createServer(app);


const io = initializeSocket(server, allowedOrigins);


app.set("io", io);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.IO server initialized");
      console.log("Allowed origins:", allowedOrigins);
    });
  } catch (error) {
    console.error("Server startup error:", error.message);
    process.exit(1);
  }
};

startServer();
