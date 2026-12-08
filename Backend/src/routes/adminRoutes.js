
import express from "express";

import {
  adminLogin,
  adminLogout,
  getAdminProfile,
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getAllRequests,
} from "../controllers/adminController.js";

import { protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.post("/login", adminLogin);

// Protected routes
router.get("/me", protectAdmin, getAdminProfile);
router.post("/logout", protectAdmin, adminLogout);

router.get("/dashboard", protectAdmin, getDashboardStats);

router.get("/users", protectAdmin, getAllUsers);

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

