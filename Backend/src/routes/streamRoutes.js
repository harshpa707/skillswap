
import express from "express";
import { generateStreamToken } from "../controllers/streamController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/token", protect, generateStreamToken);

export default router;
