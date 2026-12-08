
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

const resetAdminPassword = async () => {
  try {
    const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Required environment variables are missing.");
    }

    await mongoose.connect(MONGO_URI, {
      dbName: "SkillSwap",
    });

    const email = ADMIN_EMAIL.trim().toLowerCase();

    const admin = await Admin.findOne({ email });

    if (!admin) {
      console.log("Admin not found. Creating a new Admin.");

      const hashedPassword = await bcrypt.hash(
        ADMIN_PASSWORD,
        12
      );

      await Admin.create({
        name: process.env.ADMIN_NAME || "SkillSwap Admin",
        email,
        password: hashedPassword,
      });

      console.log("Admin created successfully.");
    } else {
      const hashedPassword = await bcrypt.hash(
        ADMIN_PASSWORD,
        12
      );

      admin.password = hashedPassword;
      await admin.save();

      console.log("Admin password updated successfully.");
    }
  } catch (error) {
    console.error("Admin reset error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

resetAdminPassword();
