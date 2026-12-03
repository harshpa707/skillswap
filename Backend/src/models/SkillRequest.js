import mongoose from "mongoose";

const skillRequestSchema = new mongoose.Schema(
  {
    fromId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    fromRole: {
      type: String,
      enum: ["student", "teacher"],
      required: true,
    },
    toId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    toRole: {
      type: String,
      enum: ["student", "teacher"],
      required: true,
    },
    skill: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

skillRequestSchema.index({ fromId: 1, toId: 1, skill: 1, status: 1 });
skillRequestSchema.index({ toId: 1, status: 1, createdAt: -1 });

export default mongoose.model("SkillRequest", skillRequestSchema);
