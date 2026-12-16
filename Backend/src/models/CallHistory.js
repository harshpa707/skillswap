
import mongoose from "mongoose";

const callHistorySchema = new mongoose.Schema(
  {
    callId: {
      type: String,
      required: true,
      unique: true,
    },

    callerId: {
      type: String,
      required: true,
    },

    callerRole: {
      type: String,
      enum: ["student", "teacher"],
      required: true,
    },

    receiverId: {
      type: String,
      required: true,
    },

    receiverRole: {
      type: String,
      enum: ["student", "teacher"],
      required: true,
    },

    callType: {
      type: String,
      enum: ["audio", "video"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "ringing",
        "ongoing",
        "completed",
        "missed",
        "rejected",
      ],
      default: "ringing",
    },

    startedAt: {
      type: Date,
      default: null,
    },

    acceptedAt: {
      type: Date,
      default: null,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    duration: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

callHistorySchema.index({ callerId: 1, receiverId: 1, createdAt: -1 });
callHistorySchema.index({ receiverId: 1, callerId: 1, createdAt: -1 });

export default mongoose.model("CallHistory", callHistorySchema);
