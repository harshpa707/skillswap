import express from "express";
import { getSessionMessages } from "../controllers/sessionChatController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:sessionId/messages", protect, getSessionMessages);

export default router;