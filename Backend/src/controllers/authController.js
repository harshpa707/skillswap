import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import transporter from "../config/email.js";
import { findAccount, serializeAccount } from "../utils/accounts.js";

const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

async function registerUser(req, res, Model, role) {
  try {
    const body = req.body || {};
    const { name, email, skills, contact, password } = body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      (typeof skills !== "string" &&
        !(role === "Student" && Array.isArray(skills))) ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be filled.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const studentSkills =
      role === "Student"
        ? (Array.isArray(skills) ? skills : skills.split(","))
            .map((skill) =>
              typeof skill === "string" ? skill.trim() : ""
            )
            .filter(Boolean)
        : null;

    if (
      Array.isArray(skills) &&
      (skills.length > 5 ||
        skills.some(
          (skill) => typeof skill !== "string" || !skill.trim()
        ))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select up to 5 valid skills.",
      });
    }

    if (studentSkills && studentSkills.length > 5) {
      return res.status(400).json({
        success: false,
        message: "Please select up to 5 valid skills.",
      });
    }

    const cleanSkills = studentSkills
      ? [
          ...new Map(
            studentSkills.map((skill) => [skill.toLowerCase(), skill])
          ).values(),
        ]
      : skills.trim();
    const cleanContact = typeof contact === "string" ? contact.trim() : "";

    if (
      cleanName.length < 3 ||
      cleanName.length > 34 ||
      !/^[A-Za-z ]+$/.test(cleanName) ||
      /([A-Za-z])\1{2}/i.test(cleanName)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email.",
      });
    }

    if (
      (Array.isArray(cleanSkills) && cleanSkills.length === 0) ||
      (!Array.isArray(cleanSkills) && !cleanSkills)
    ) {
      return res.status(400).json({
        success: false,
        message: "A skill is required.",
      });
    }

    if (role === "Student") {
      const contactDigits = cleanContact.replace(/\D/g, "");
      if (contactDigits.length < 7 || contactDigits.length > 15) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid phone number.",
        });
      }
    }

    if (
      password.length < 3 ||
      password.length > 14 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be 3-14 characters with uppercase and lowercase letters.",
      });
    }

    const existingAccount = await Promise.all([
      Student.exists({ email: cleanEmail }),
      Teacher.exists({ email: cleanEmail }),
    ]);
    if (existingAccount.some(Boolean)) {
      return res.status(409).json({
        success: false,
        message: "Email already registered. Please login.",
      });
    }

    const user = await Model.create({
      name: cleanName,
      email: cleanEmail,
      skills: cleanSkills,
      contact: cleanContact,
      password: await bcrypt.hash(password, 12),
    });

    return res.status(201).json({
      success: true,
      message: `${role} account created successfully.`,
      user: serializeAccount(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    console.error("Signup failed:", error);
    return res.status(500).json({
      success: false,
      message: "Server error during signup.",
    });
  }
}

export const studentSignup = (req, res) =>
  registerUser(req, res, Student, "Student");

export const teacherSignup = (req, res) =>
  registerUser(req, res, Teacher, "Teacher");

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = await Student.findOne({ email: cleanEmail }).select("+password");
    let role = "student";

    if (!user) {
      user = await Teacher.findOne({ email: cleanEmail }).select("+password");
      role = "teacher";
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found. Please signup first.",
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact support.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in environment variables.");
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, authCookieOptions);
    return res.status(200).json({
      success: true,
      message: "Login successful!",
      user: serializeAccount(user),
    });
  } catch (error) {
    console.error("Login failed:", error);
    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

export const currentUser = async (req, res) => {
  try {
    const user = await findAccount(req.user.id, req.user.role);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Your account could not be found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: serializeAccount(user),
    });
  } catch (error) {
    console.error("Unable to load current account:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load your account.",
    });
  }
};

export const logout = (req, res) => {
  const { maxAge, ...clearOptions } = authCookieOptions;
  res.clearCookie("token", clearOptions);
  return res.status(200).json({ success: true });
};

const findAccountByEmail = async (email) => {
  const student = await Student.findOne({ email });
  return student || Teacher.findOne({ email });
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

export const forgotPassword = async (req, res) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const user = await findAccountByEmail(email);
    const genericMessage =
      "If an account exists, a password reset link will be sent.";

    if (!user) {
      return res.status(200).json({ message: genericMessage });
    }

    const clientUrl = process.env.CLIENT_URL?.split(",")[0]?.trim();
    if (!clientUrl) {
      throw new Error("CLIENT_URL is missing in environment variables.");
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetUrl = `${clientUrl.replace(/\/+$/, "")}/reset-password/${resetToken}`;

    try {
      await transporter.sendMail({
        from: `"SkillSwap" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "SkillSwap - Password Reset",
        html: `
          <div style="font-family: Arial; padding: 20px;">
            <h2>Reset Your SkillSwap Password</h2>
            <p>Hello ${escapeHtml(user.name)},</p>
            <p>We received a request to reset your password.</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 22px; background: #ff6900; color: white; text-decoration: none; border-radius: 6px;">
              Reset Password
            </a>
            <p>This link expires in 15 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p>Team SkillSwap</p>
          </div>
        `,
      });
    } catch (mailError) {
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();
      throw mailError;
    }

    return res.status(200).json({ message: genericMessage });
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({
      message: "Unable to send reset email. Please try again.",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body || {};

    if (
      typeof token !== "string" ||
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        message: "Password must be between 8 and 72 bytes.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
    const tokenQuery = {
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    };
    const user =
      (await Student.findOne(tokenQuery)) ||
      (await Teacher.findOne(tokenQuery));

    if (!user) {
      return res.status(400).json({
        message: "Reset link is invalid or expired.",
      });
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({
      message: "Password reset successful. Please login.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
};
