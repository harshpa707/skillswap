
import bcrypt from "bcryptjs";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";

export const studentSignup = async (req, res) => {
  try {
    const { name, email, skills, contact, password } = req.body;

    // Required fields
    if (!name || !email || !skills || !contact || !password) {
      return res.status(400).json({
        success: false,
        message: "All student fields are required.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanSkills = skills.trim();
    const cleanContact = String(contact).trim();

    // Name validation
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

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email.",
      });
    }

    // Contact validation
    const digits = cleanContact.replace(/\D/g, "");

    if (digits.length < 7 || digits.length > 15) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
    }

    // Password validation
    if (
      password.length < 3 ||
      password.length > 14 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be 3-14 characters with uppercase and lowercase letters.",
      });
    }

    // Check email in both collections
    const existingStudent = await Student.findOne({ email: cleanEmail });
    const existingTeacher = await Teacher.findOne({ email: cleanEmail });

    if (existingStudent || existingTeacher) {
      return res.status(409).json({
        success: false,
        message: "Email already registered. Please login.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create student
    const student = await Student.create({
      name: cleanName,
      email: cleanEmail,
      skills: cleanSkills,
      contact: cleanContact,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "Student account created successfully.",
      user: {
        id: student._id,
        name: student.name,
        email: student.email,
        skills: student.skills,
        contact: student.contact,
        role: student.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    console.error("Student Signup Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during student signup.",
    });
  }
};
