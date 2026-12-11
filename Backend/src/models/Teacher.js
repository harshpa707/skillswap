
import mongoose from "mongoose";

const teacherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 34,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    skills: {
      type: String,
      default: "",
      trim: true,
    },

    availability: {
      timezone: {
        type: String,
        default: "Asia/Kolkata",
      },
      weeklySchedule: [
        {
          dayOfWeek: {
            type: Number,
            min: 0,
            max: 6,
            required: true,
          },
          enabled: {
            type: Boolean,
            default: false,
          },
          slots: [
            {
              startTime: {
                type: String,
                required: true,
              },
              endTime: {
                type: String,
                required: true,
              },
            },
          ],
        },
      ],
    },

    contact: {
      type: String,
      default: "",
      trim: true,
    },
    fcmTokens: {
  type: [String],
  default: [],
},

    password: {
      type: String,
      required: true,
      select: false,
    },

    resetPasswordToken: {
      type: String,
      default: null,
      select: false,
    },

    resetPasswordExpires: {
      type: Date,
      default: null,
      select: false,
    },

    role: {
      type: String,
      default: "Teacher",
      immutable: true,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: null,
    },

    bio: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true },
    specialization: { type: String, default: "", trim: true },
    collegeName: { type: String, default: "", trim: true },
    branch: { type: String, default: "", trim: true },
    companyName: { type: String, default: "", trim: true },
    experience: { type: String, default: "", trim: true },
    projects: { type: String, default: "", trim: true },
    projectLink: { type: String, default: "", trim: true },
    linkedinUrl: { type: String, default: "", trim: true },
    profileImage: { type: String, default: "" },
    profileImagePublicId: { type: String, default: "", select: false },
    profileCoverImage: { type: String, default: "" },
    cvData: { type: String, default: "" },
    cvFileName: { type: String, default: "", trim: true },
    skillLevels: { type: Map, of: String, default: {} },
    settings: {
      notifications: { type: Boolean, default: true },
      emailUpdates: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

const Teacher = mongoose.model("Teacher", teacherSchema);

export default Teacher;
