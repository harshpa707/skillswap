import mongoose from "mongoose";

const skillMessageSchema = new mongoose.Schema(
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
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
  },
  { timestamps: true }
);

skillMessageSchema.index({ fromId: 1, toId: 1, createdAt: -1 });
skillMessageSchema.index({ toId: 1, fromId: 1, createdAt: -1 });

export default mongoose.model("SkillMessage", skillMessageSchema);
