
import mongoose from "mongoose";

const sessionMessageSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LearningSession",
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    senderRole: {
      type: String,
      enum: ["student", "teacher"],
      required: true,
    },
    senderName: {
      type: String,
      default: "User",
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
  },
  { timestamps: true }
);

export default mongoose.model(
  "SessionMessage",
  sessionMessageSchema
);
