import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import { getFirebaseMessaging } from "../config/firebaseAdmin.js";
import { sendPushToAccount } from "../utils/pushNotifications.js";

export const saveFCMToken = async (req, res) => {
  try {
    const { fcmToken } = req.body;

    if (typeof fcmToken !== "string" || !fcmToken.trim()) {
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
        $addToSet: { fcmTokens: fcmToken.trim() },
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

export const removeFCMToken = async (req, res) => {
  try {
    const { fcmToken } = req.body || {};
    if (typeof fcmToken !== "string" || !fcmToken.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid FCM token is required",
      });
    }

    const { id, role } = req.user;
    const Model =
      role === "student" ? Student : role === "teacher" ? Teacher : null;
    if (!Model) {
      return res.status(403).json({
        success: false,
        message: "Invalid user role",
      });
    }

    await Model.updateOne({ _id: id }, { $pull: { fcmTokens: fcmToken } });
    return res.status(200).json({
      success: true,
      message: "FCM token removed successfully",
    });
  } catch (error) {
    console.error("Remove FCM Token Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove FCM token",
    });
  }
};

export const sendTestNotification = async (req, res) => {
  try {
    const { title, body } = req.body;
    const { id, role } = req.user;
    const messaging = getFirebaseMessaging();
    if (!messaging) {
      return res.status(503).json({
        success: false,
        message: "Firebase Admin credentials are not configured",
      });
    }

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

    const response = await sendPushToAccount(user, {
      title: title || "SkillSwap Notification",
      body: body || "You have a new notification!",
      url: "/dashboard",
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
    });
  }
};