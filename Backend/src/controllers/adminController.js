
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Admin from "../models/Admin.js";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import SkillRequest from "../models/SkillRequest.js";

const adminCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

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
    const { role, search } = req.query;

    const filter = {};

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
    const requests = await SkillRequest.find()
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
