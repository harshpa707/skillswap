
import streamClient from "../config/stream.js";

export const generateStreamToken = async (req, res) => {
  try {
    // Use the authenticated user from your existing middleware
    const userId = String(
      req.user?._id || req.user?.id
    );

    const role = String(req.user?.role || "").toLowerCase();

    if (!userId || userId === "undefined") {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!["student", "teacher"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Invalid user role",
      });
    }

    const userName =
      req.user?.name ||
      req.user?.fullName ||
      `${role}-${userId}`;

    await streamClient.upsertUsers([
      {
        id: userId,
        name: userName,
        role: "user",
      },
    ]);

    const token = streamClient.generateUserToken({
      user_id: userId,
      validity_in_seconds: 3600,
    });

    return res.status(200).json({
      success: true,
      apiKey: process.env.STREAM_API_KEY,
      userId,
      userName,
      token,
    });
  } catch (error) {
    console.error("Stream token error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate Stream token",
    });
  }
};
