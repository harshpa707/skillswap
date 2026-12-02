import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";


const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: "Teacher",
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};
export const teacherSignup = async (req, res) => {
  try {
    const { name, email, skills, password } = req.body;

    if (!name || !email || !skills || !password) {
      return res.status(400).json({
        success: false,
        message: "All teacher fields are required.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanSkills = skills.trim();

    if (
      cleanName.length < 3 ||
      cleanName.length > 34 ||
      !/^[A-Za-z ]+$/.test(cleanName)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address.",
      });
    }

    if (
      password.length < 3 ||
      password.length > 14 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must contain uppercase and lowercase letters.",
      });
    }

    const existingStudent = await Student.findOne({ email: cleanEmail });
    const existingTeacher = await Teacher.findOne({ email: cleanEmail });

    if (existingStudent || existingTeacher) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const teacher = await Teacher.create({
      name: cleanName,
      email: cleanEmail,
      skills: cleanSkills,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "Teacher account created successfully.",
      user: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        skills: teacher.skills,
        role: teacher.role,
      },
    });
  } catch (error) {
    console.error("Teacher Signup Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during teacher signup.",
    });
  }
};

export const teacherLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const teacher = await Teacher.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!teacher) {
      return res.status(401).json({
        success: false,
        message: "Teacher account not found.",
      });
    }

    const isMatch = await bcrypt.compare(password, teacher.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(teacher);

    return res.status(200).json({
      success: true,
      message: "Teacher login successful.",
      token,
      user: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        skills: teacher.skills,
        role: teacher.role,
      },
    });
  } catch (error) {
    console.error("Teacher Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during teacher login.",
    });
  }
};