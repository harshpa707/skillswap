import express from "express";
import {
  createRequest,
  deleteRequest,
  listRequests,
  updateRequest,
} from "../controllers/requestController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", listRequests);
router.post("/", createRequest);
router.patch("/:id", updateRequest);
router.delete("/:id", deleteRequest);

export default router;
