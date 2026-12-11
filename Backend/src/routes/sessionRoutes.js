
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  updateAvailability,
  getAvailability,
  bookSession,
  getMySessions,
  updateSessionStatus,
} from "../controllers/sessionController.js";

const router = express.Router();

// All session APIs require login
router.use(protect);

// Teacher availability
router.patch(
  "/availability",
  updateAvailability
);

// Teacher's own availability
router.get(
  "/availability/me",
  (req, res, next) => {
    req.params.teacherId = req.user.id;
    next();
  },
  getAvailability
);

// Public profile's availability (login required)
router.get(
  "/availability/:teacherId",
  getAvailability
);

// Student booking
router.post(
  "/book",
  bookSession
);

// Logged-in user's sessions
router.get(
  "/my",
  getMySessions
);

// Accept, reject, cancel, complete
router.patch(
  "/:id/status",
  updateSessionStatus
);

export default router;
