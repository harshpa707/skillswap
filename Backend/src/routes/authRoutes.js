
import express from "express";

import { studentSignup } from "../controllers/studentController.js";
import { teacherSignup } from "../controllers/teacherController.js";

const router = express.Router();

router.post("/student/signup", studentSignup);

router.post("/teacher/signup", teacherSignup);

export default router;
