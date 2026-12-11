
import mongoose from "mongoose";

const learningSessionSchema = new mongoose.Schema(
  {
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
      index: true,
    },

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },

    skill: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    startAt: {
      type: Date,
      required: true,
    },

    endAt: {
      type: Date,
      required: true,
    },

    duration: {
      type: Number,
      enum: [30, 60, 90, 120],
      default: 30,
    },

    message: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    meetingLink: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Rejected",
        "Cancelled",
        "Completed",
      ],
      default: "Pending",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

learningSessionSchema.index({
  teacherId: 1,
  startAt: 1,
  endAt: 1,
  status: 1,
});

learningSessionSchema.index({
  studentId: 1,
  startAt: -1,
});

const LearningSession = mongoose.model(
  "LearningSession",
  learningSessionSchema
);

export default LearningSession;
