
import express from "express";

import {
  adminLogin,
  adminLogout,
  getAdminProfile,
  getAdminUser,
  getAdminUserPresence,
  updateAdminUser,
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getAllRequests,
} from "../controllers/adminController.js";
import {
  getAdminSiteContent,
  uploadHeroImage,
  updateAdminSiteContent,
} from "../controllers/siteContentController.js";

import { protectAdmin } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

const parseHeroImageUpload = (req, res, next) => {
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

// Public route
router.post("/login", adminLogin);

// Protected routes
router.get("/me", protectAdmin, getAdminProfile);
router.post("/logout", protectAdmin, adminLogout);

router.get("/dashboard", protectAdmin, getDashboardStats);
router.get("/content", protectAdmin, getAdminSiteContent);
router.put("/content", protectAdmin, updateAdminSiteContent);
router.post(
  "/content/hero-image",
  protectAdmin,
  parseHeroImageUpload,
  uploadHeroImage
);

router.get("/users", protectAdmin, getAllUsers);
router.get("/users/:role/:id", protectAdmin, getAdminUser);
router.get("/users/:role/:id/presence", protectAdmin, getAdminUserPresence);
router.patch("/users/:role/:id", protectAdmin, updateAdminUser);

router.patch(
  "/users/:role/:id/status",
  protectAdmin,
  updateUserStatus
);

router.delete(
  "/users/:role/:id",
  protectAdmin,
  deleteUser
);

router.get("/requests", protectAdmin, getAllRequests);

export default router;

