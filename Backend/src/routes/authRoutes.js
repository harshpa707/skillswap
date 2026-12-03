
import express from "express";

import {
  studentSignup,
  teacherSignup,
  login,
  currentUser,
  logout,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/student/signup", studentSignup);
router.post("/teacher/signup", teacherSignup);

router.post("/login", login);
router.get("/me", protect, currentUser);
router.post("/logout", logout);

export default router;
