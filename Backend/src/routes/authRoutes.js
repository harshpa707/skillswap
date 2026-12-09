
import express from "express";

import {
  studentSignup,
  teacherSignup,
  login,
  currentUser,
  logout,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/student/signup", studentSignup);
router.post("/teacher/signup", teacherSignup);

router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.get("/me", protect, currentUser);
router.post("/logout", logout);

export default router;
