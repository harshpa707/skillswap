import express from "express";
import { createMessage, listMessages } from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", listMessages);
router.post("/", createMessage);

export default router;
