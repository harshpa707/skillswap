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
router.get("/availability/:teacherId", getAvailability);
router.use(protect);
router.patch("/availability", updateAvailability);
router.get("/availability/me", (req, res, next) => {
  req.params.teacherId = "me";
  next();
}, getAvailability);
router.post("/book", bookSession);
router.get("/my", getMySessions);
router.patch("/:id/status", updateSessionStatus);
export default router;