import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import {
  findAccount,
  modelForRole,
  normalizeRole,
  serializeAccount,
} from "../utils/accounts.js";
import uploadToCloudinary from "../utils/cloudinary.js";

const profileFields = new Set([
  "name",
  "email",
  "contact",
  "skills",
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
  "cvData",
  "cvFileName",
  "skillLevels",
    "availability", 
]);

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

export const listUsers = async (req, res) => {
  try {
    const [students, teachers] = await Promise.all([
      Student.find()
        .select("-password -email -contact -cvData -cvFileName -settings -profileCoverImage")
        .limit(500),
      Teacher.find()
        .select("-password -email -contact -cvData -cvFileName -settings -profileCoverImage")
        .limit(500),
    ]);

    return res.status(200).json({
      success: true,
      users: [...students, ...teachers].map((user) =>
        serializeAccount(user, { includePrivate: false })
      ),
    });
  } catch (error) {
    console.error("Unable to load public profiles:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load community profiles.",
    });
  }
};

export const getPublicProfile = async (req, res) => {
  const Model = modelForRole(req.params.role);
  if (!Model || !mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({
      success: false,
      message: "Profile not found.",
    });
  }

  try {
    const user = await Model.findById(req.params.id).select(
      "-password -email -contact -cvData -cvFileName -settings -fcmTokens"
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: serializeAccount(user, { includePrivate: false }),
    });
  } catch (error) {
    console.error("Unable to load public profile:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load this profile.",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await findAccount(req.user.id, req.user.role);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: serializeAccount(user),
    });
  } catch (error) {
    console.error("Unable to load profile:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load your profile.",
    });
  }
};

export const updateCurrentUser = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Profile updates must be a JSON object.",
      });
    }

    const Model = modelForRole(req.user.role);
    const user = await findAccount(req.user.id, req.user.role);
    if (!Model || !user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    const fields = Object.keys(req.body);
    const unsupportedField = fields.find((field) => !profileFields.has(field));
    if (unsupportedField) {
      return res.status(400).json({
        success: false,
        message: `Profile field "${unsupportedField}" cannot be updated.`,
      });
    }

    const updates = { ...req.body };
    if (updates.name !== undefined) {
      updates.name = typeof updates.name === "string" ? updates.name.trim() : "";
      if (updates.name.length < 3 || updates.name.length > 34 || !/^[A-Za-z ]+$/.test(updates.name)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid name.",
        });
      }
    }

    if (updates.email !== undefined) {
      updates.email = typeof updates.email === "string" ? updates.email.trim().toLowerCase() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email.",
        });
      }

      const currentRole = req.user.role.toLowerCase();
      const [studentMatch, teacherMatch] = await Promise.all([
        Student.findOne({
          email: updates.email,
          ...(currentRole === "student" ? { _id: { $ne: user._id } } : {}),
        }),
        Teacher.findOne({
          email: updates.email,
          ...(currentRole === "teacher" ? { _id: { $ne: user._id } } : {}),
        }),
      ]);
      if (studentMatch || teacherMatch) {
        return res.status(409).json({
          success: false,
          message: "Email already registered.",
        });
      }
    }

    if (updates.contact !== undefined) {
      updates.contact =
        typeof updates.contact === "string" ? updates.contact.trim() : "";
      if (
        updates.contact &&
        (updates.contact.replace(/\D/g, "").length < 7 ||
          updates.contact.replace(/\D/g, "").length > 15)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid contact number.",
        });
      }
    }

    if (updates.skills !== undefined) {
      const skills = Array.isArray(updates.skills)
        ? updates.skills
        : typeof updates.skills === "string"
          ? updates.skills.split(",")
          : null;

      if (!skills || skills.some((skill) => typeof skill !== "string")) {
        return res.status(400).json({
          success: false,
          message: "Skills must be an array or comma-separated string.",
        });
      }

      const cleanSkills = [
        ...new Map(
          skills
            .map((skill) => skill.trim())
            .filter(Boolean)
            .map((skill) => [skill.toLowerCase(), skill])
        ).values(),
      ];
      if (cleanSkills.join(", ").length > 500) {
        return res.status(400).json({
          success: false,
          message: "Skills must be 500 characters or fewer.",
        });
      }
      updates.skills =
        normalizeRole(req.user.role) === "student"
          ? cleanSkills
          : cleanSkills.join(", ");
    }

    if (updates.projects !== undefined) {
      if (
        typeof updates.projects !== "string" ||
        updates.projects.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Projects must be 1000 characters or fewer.",
        });
      }
      updates.projects = updates.projects.trim();
    }

    if (updates.bio !== undefined) {
      if (typeof updates.bio !== "string" || updates.bio.length > 200) {
        return res.status(400).json({
          success: false,
          message: "About Me must be 200 characters or fewer.",
        });
      }
      updates.bio = updates.bio.trim();
    }

    for (const field of [
      "location",
      "specialization",
      "collegeName",
      "branch",
      "companyName",
    ]) {
      if (updates[field] !== undefined) {
        updates[field] =
          typeof updates[field] === "string" ? updates[field].trim() : "";
        if (updates[field].length > 100) {
          return res.status(400).json({
            success: false,
            message: `${field} must be 100 characters or fewer.`,
          });
        }
      }
    }

    if (updates.experience !== undefined) {
      updates.experience =
        typeof updates.experience === "string" ? updates.experience.trim() : "";
      if (updates.experience.length > 50) {
        return res.status(400).json({
          success: false,
          message: "Experience must be 50 characters or fewer.",
        });
      }
    }

    for (const field of ["projectLink", "linkedinUrl"]) {
      if (updates[field] !== undefined) {
        updates[field] =
          typeof updates[field] === "string" ? updates[field].trim() : "";
        if (!isValidHttpUrl(updates[field])) {
          return res.status(400).json({
            success: false,
            message: `Please enter a valid ${field === "projectLink" ? "project" : "LinkedIn"} URL.`,
          });
        }
      }
    }

    if (updates.skillLevels !== undefined) {
      if (
        !updates.skillLevels ||
        typeof updates.skillLevels !== "object" ||
        Array.isArray(updates.skillLevels) ||
        Object.values(updates.skillLevels).some(
          (level) => !["Beginner", "Intermediate", "Advanced"].includes(level)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Skill levels are invalid.",
        });
      }
    }

    if (updates.profileImage !== undefined) {
      let isHttpImageUrl = false;
      if (typeof updates.profileImage === "string" && updates.profileImage) {
        try {
          const imageUrl = new URL(updates.profileImage);
          isHttpImageUrl = ["http:", "https:"].includes(imageUrl.protocol);
        } catch {
          isHttpImageUrl = false;
        }
      }

      if (
        typeof updates.profileImage !== "string" ||
        updates.profileImage.length > 2_100_000 ||
        (updates.profileImage &&
          !/^data:image\/(?:png|jpeg|webp|gif);base64,/.test(updates.profileImage) &&
          !isHttpImageUrl)
      ) {
        return res.status(400).json({
          success: false,
          message: "Profile image is invalid or too large.",
        });
      }
    }

    if (updates.profileCoverImage !== undefined) {
      if (
        typeof updates.profileCoverImage !== "string" ||
        updates.profileCoverImage.length > 1_500_000 ||
        (updates.profileCoverImage &&
          !/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(
            updates.profileCoverImage
          ))
      ) {
        return res.status(400).json({
          success: false,
          message: "Cover image is invalid or too large.",
        });
      }
    }

    if (updates.cvData !== undefined) {
      if (
        typeof updates.cvData !== "string" ||
        updates.cvData.length > 1_500_000 ||
        (updates.cvData &&
          !/^data:application\/(?:pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,/.test(
            updates.cvData
          ))
      ) {
        return res.status(400).json({
          success: false,
          message: "CV file is invalid or too large.",
        });
      }
    }

    for (const [field, value] of Object.entries(updates)) {
      user.set(field, value);
    }
    await user.save();

    return res.status(200).json({
      success: true,
      user: serializeAccount(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    console.error("Unable to update profile:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update your profile.",
    });
  }
};

export const updateSettings = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Settings must be a JSON object.",
      });
    }

    const { notifications, emailUpdates } = req.body;
    if (
      typeof notifications !== "boolean" ||
      typeof emailUpdates !== "boolean" ||
      Object.keys(req.body).length !== 2
    ) {
      return res.status(400).json({
        success: false,
        message: "Both notification preferences must be provided.",
      });
    }

    const user = await findAccount(req.user.id, req.user.role);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    user.settings = { notifications, emailUpdates };
    await user.save();

    return res.status(200).json({
      success: true,
      user: serializeAccount(user),
    });
  } catch (error) {
    console.error("Unable to update settings:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save your settings.",
    });
  }
};

export const uploadCurrentProfileImage = async (req, res) => {
  let uploadedImage;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    const user = await findAccount(
      req.user.id,
      req.user.role,
      "+profileImagePublicId"
    );
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    uploadedImage = await uploadToCloudinary(req.file.buffer, {
      folder: "skillswap/profiles",
      resource_type: "image",
      transformation: [
        { width: 800, height: 800, crop: "limit" },
        { quality: "auto", fetch_format: "auto" },
      ],
    });

    if (!uploadedImage?.secure_url || !uploadedImage.public_id) {
      throw new Error("Cloudinary did not return the uploaded image details.");
    }

    const oldPublicId = user.profileImagePublicId;
    user.profileImage = uploadedImage.secure_url;
    user.profileImagePublicId = uploadedImage.public_id;
    await user.save();

    if (oldPublicId && oldPublicId !== uploadedImage.public_id) {
      try {
        await cloudinary.uploader.destroy(oldPublicId, {
          resource_type: "image",
        });
      } catch (deleteError) {
        console.error("Old profile image deletion failed:", deleteError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile image uploaded successfully.",
      profileImage: user.profileImage,
      user: serializeAccount(user),
    });
  } catch (error) {
    if (uploadedImage?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.public_id, {
          resource_type: "image",
        });
      } catch (cleanupError) {
        console.error("New profile image cleanup failed:", cleanupError);
      }
    }

    console.error("Profile image upload error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to upload profile image.",
    });
  }
};
