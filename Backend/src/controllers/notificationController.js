import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import { messaging } from "../config/firebaseAdmin.js";

export const saveFCMToken = async (req, res) => {
  try {
    const { fcmToken } = req.body;

    if (!fcmToken || typeof fcmToken !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid FCM token is required",
      });
    }

    const { id, role } = req.user;

    let Model;

    if (role === "student") {
      Model = Student;
    } else if (role === "teacher") {
      Model = Teacher;
    } else {
      return res.status(403).json({
        success: false,
        message: "Invalid user role",
      });
    }

    const user = await Model.findByIdAndUpdate(
      id,
      {
        $addToSet: { fcmTokens: fcmToken },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "FCM token saved successfully",
    });
  } catch (error) {
    console.error("Save FCM Token Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save FCM token",
    });
  }
};

export const sendTestNotification = async (req, res) => {
  try {
    const { title, body } = req.body;
    const { id, role } = req.user;

    let Model;

    if (role === "student") {
      Model = Student;
    } else if (role === "teacher") {
      Model = Teacher;
    } else {
      return res.status(403).json({
        success: false,
        message: "Invalid role",
      });
    }

    const user = await Model.findById(id);

    if (!user || !user.fcmTokens?.length) {
      return res.status(404).json({
        success: false,
        message: "No FCM tokens found for this user",
      });
    }

    const response = await messaging.sendEachForMulticast({
      tokens: user.fcmTokens,
      notification: {
        title: title || "SkillSwap Notification",
        body: body || "You have a new notification!",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Notification sending completed",
      successCount: response.successCount,
      failureCount: response.failureCount,
    });
  } catch (error) {
    console.error("Notification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send notification",
      error: error.message,
    });
  }
};