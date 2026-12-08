import express from "express";
import {
  getCurrentUser,
  getPublicProfile,
  listUsers,
  updateCurrentUser,
  updateSettings,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", listUsers);
router.get("/me", protect, getCurrentUser);
router.get("/:role/:id", getPublicProfile);
router.patch("/me", protect, updateCurrentUser);
router.patch("/me/settings", protect, updateSettings);

export default router;
