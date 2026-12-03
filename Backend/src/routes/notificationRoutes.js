import express from "express";

import {
  saveFCMToken,
  sendTestNotification,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/save-token", protect, saveFCMToken);

router.post("/send-test", protect, sendTestNotification);

export default router;