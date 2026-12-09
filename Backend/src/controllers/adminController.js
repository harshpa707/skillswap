
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Admin from "../models/Admin.js";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import SkillRequest from "../models/SkillRequest.js";
import { modelForRole } from "../utils/accounts.js";
import { isUserOnline } from "../sockets/sockets.js";

const adminCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

const adminProfileFields = [
  "name",
  "email",
  "skills",
  "contact",
  "bio",
  "location",
  "specialization",
  "collegeName",
  "branch",
  "companyName",
  "experience",
  "projects",
  "projectLink",
  "linkedinUrl",
  "profileImage",
  "profileCoverImage",
];

function serializeAdminUser(user) {
  const profile = {};
  for (const field of adminProfileFields) {
    profile[field] = user[field];
  }

  return {
    ...profile,
    id: String(user._id),
    role: user.role.toLowerCase(),
    isBlocked: user.isBlocked,
    createdAt: user.createdAt,
    lastSeen: user.lastSeen,
  };
}

function getUserModel(role) {
  const Model = modelForRole(role);
  return Model || null;
}

// ADMIN LOGIN
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials.",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials.",
      });
    }

    if (!process.env.ADMIN_JWT_SECRET) {
      throw new Error("ADMIN_JWT_SECRET is missing.");
    }

    const token = jwt.sign(
      {
        id: admin._id,
        email: admin.email,
        role: "admin",
      },
      process.env.ADMIN_JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("adminToken", token, adminCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      admin: {
        id: String(admin._id),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during admin login.",
    });
  }
};

// GET USER PROFILE FOR ADMIN
export const getAdminUser = async (req, res) => {
  try {
    const Model = getUserModel(req.params.role);
    if (!Model || !mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "A valid user role and ID are required.",
      });
    }

    const user = await Model.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: serializeAdminUser(user),
    });
  } catch (error) {
    console.error("Get admin user profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load user profile.",
    });
  }
};

// UPDATE USER PROFILE FOR ADMIN
export const updateAdminUser = async (req, res) => {
  try {
    const Model = getUserModel(req.params.role);
    if (!Model || !mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "A valid user role and ID are required.",
      });
    }

    const body = req.body || {};
    const updates = {};

    for (const field of adminProfileFields) {
      if (field === "skills" || body[field] === undefined) continue;
      if (typeof body[field] !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string.`,
        });
      }
      updates[field] = body[field].trim();
    }

    if (body.skills !== undefined) {
      const skills = Array.isArray(body.skills)
        ? body.skills
        : typeof body.skills === "string"
          ? body.skills.split(",")
          : null;

      if (!skills || skills.some((skill) => typeof skill !== "string")) {
        return res.status(400).json({
          success: false,
          message: "Skills must be entered as text or a list of strings.",
        });
      }

      const cleanSkills = skills.map((skill) => skill.trim()).filter(Boolean);
      updates.skills =
        req.params.role.toLowerCase() === "student"
          ? cleanSkills
          : cleanSkills.join(", ");
    }

    if (updates.name !== undefined) {
      if (updates.name.length < 3 || updates.name.length > 34) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 3 and 34 characters.",
        });
      }
    }

    if (updates.email !== undefined) {
      updates.email = updates.email.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address.",
        });
      }

      const OtherModel = Model === Student ? Teacher : Student;
      const [existingInCurrentModel, existingInOtherModel] = await Promise.all([
        Model.exists({
          email: updates.email,
          _id: { $ne: req.params.id },
        }),
        OtherModel.exists({ email: updates.email }),
      ]);

      if (existingInCurrentModel || existingInOtherModel) {
        return res.status(409).json({
          success: false,
          message: "Email is already used by another account.",
        });
      }
    }

    const user = await Model.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User profile updated successfully.",
      user: serializeAdminUser(user),
    });
  } catch (error) {
    console.error("Update admin user profile error:", error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already used by another account.",
      });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: "Unable to update user profile.",
    });
  }
};

// GET USER PRESENCE FOR ADMIN
export const getAdminUserPresence = async (req, res) => {
  try {
    const Model = getUserModel(req.params.role);
    if (!Model || !mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "A valid user role and ID are required.",
      });
    }

    const user = await Model.findById(req.params.id).select("lastSeen");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      presence: {
        online: isUserOnline(req.params.id, req.params.role),
        lastSeen: user.lastSeen,
      },
    });
  } catch (error) {
    console.error("Get admin user presence error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load user presence.",
    });
  }
};

// CURRENT ADMIN
export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      admin: {
        id: String(admin._id),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin profile.",
    });
  }
};

// ADMIN LOGOUT
export const adminLogout = (req, res) => {
  const { maxAge, ...clearOptions } = adminCookieOptions;

  res.clearCookie("adminToken", clearOptions);

  return res.status(200).json({
    success: true,
    message: "Admin logged out.",
  });
};

// DASHBOARD STATISTICS
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalRequests,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
      blockedStudents,
      blockedTeachers,
    ] = await Promise.all([
      Student.countDocuments(),
      Teacher.countDocuments(),
      SkillRequest.countDocuments(),
      SkillRequest.countDocuments({ status: "Pending" }),
      SkillRequest.countDocuments({ status: "Accepted" }),
      SkillRequest.countDocuments({ status: "Rejected" }),
      Student.countDocuments({ isBlocked: true }),
      Teacher.countDocuments({ isBlocked: true }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalTeachers,
        totalUsers: totalStudents + totalTeachers,
        totalRequests,
        pendingRequests,
        acceptedRequests,
        rejectedRequests,
        blockedUsers: blockedStudents + blockedTeachers,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
};

// GET ALL USERS
export const getAllUsers = async (req, res) => {
  try {
    const { role, search, blocked } = req.query;

    const filter = {};

    if (blocked === "true") {
      filter.isBlocked = true;
    }

    if (search) {
      const searchRegex = new RegExp(
        String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
      ];
    }

    const shouldGetStudents =
      !role || role.toLowerCase() === "student";

    const shouldGetTeachers =
      !role || role.toLowerCase() === "teacher";

    if (!shouldGetStudents && !shouldGetTeachers) {
      return res.status(400).json({
        success: false,
        message: "Role must be student or teacher.",
      });
    }

    const [students, teachers] = await Promise.all([
      shouldGetStudents
        ? Student.find(filter)
            .select("-password -fcmTokens -cvData -profileCoverImage")
            .sort({ createdAt: -1 })
            .lean()
        : [],

      shouldGetTeachers
        ? Teacher.find(filter)
            .select("-password -fcmTokens -cvData -profileCoverImage")
            .sort({ createdAt: -1 })
            .lean()
        : [],
    ]);

    const users = [
      ...students.map((user) => ({
        ...user,
        id: String(user._id),
        role: "student",
      })),
      ...teachers.map((user) => ({
        ...user,
        id: String(user._id),
        role: "teacher",
      })),
    ].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users.",
    });
  }
};

// BLOCK / UNBLOCK USER
export const updateUserStatus = async (req, res) => {
  try {
    const { role, id } = req.params;
    const { isBlocked } = req.body;

    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isBlocked must be true or false.",
      });
    }

    const Model =
      role.toLowerCase() === "student"
        ? Student
        : role.toLowerCase() === "teacher"
          ? Teacher
          : null;

    if (!Model) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    const user = await Model.findByIdAndUpdate(
      id,
      { isBlocked },
      { new: true, runValidators: true }
    ).select("-password -fcmTokens -cvData -profileCoverImage");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isBlocked
        ? "User blocked successfully."
        : "User unblocked successfully.",
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: role.toLowerCase(),
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user status.",
    });
  }
};

// DELETE USER
export const deleteUser = async (req, res) => {
  try {
    const { role, id } = req.params;

    const Model =
      role.toLowerCase() === "student"
        ? Student
        : role.toLowerCase() === "teacher"
          ? Teacher
          : null;

    if (!Model) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    const user = await Model.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete user.",
    });
  }
};

// GET ALL SKILL REQUESTS
export const getAllRequests = async (req, res) => {
  try {
    const status = String(req.query.status || "");
    const supportedStatuses = ["Pending", "Accepted", "Rejected"];

    if (status && !supportedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Pending, Accepted, or Rejected.",
      });
    }

    const requests = await SkillRequest.find(status ? { status } : {})
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch skill requests.",
    });
  }
};
