import express from "express";
import {
  getCurrentUser,
  getPublicProfile,
  listUsers,
  uploadCurrentProfileImage,
  updateCurrentUser,
  updateSettings,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

const parseProfileImageUpload = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error) {
      return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
        success: false,
        message: error.message || "Invalid image upload.",
      });
    }

    return next();
  });
};

router.get("/", listUsers);
router.get("/me", protect, getCurrentUser);
router.post(
  "/me/profile-image",
  protect,
  parseProfileImageUpload,
  uploadCurrentProfileImage
);
router.get("/:role/:id", getPublicProfile);
router.patch("/me", protect, updateCurrentUser);
router.patch("/me/settings", protect, updateSettings);

export default router;
