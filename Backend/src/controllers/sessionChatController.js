
import SessionMessage from "../models/SessionMessage.js";
import LearningSession from "../models/LearningSession.js";

export const getSessionMessages = async (req, res) => {
  try {
    const session = await LearningSession.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    const authorized =
      (req.user.role === "student" &&
        String(session.studentId) === String(req.user.id)) ||
      (req.user.role === "teacher" &&
        String(session.teacherId) === String(req.user.id));

    if (!authorized) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const messages = await SessionMessage.find({
      sessionId: session._id,
    })
      .sort({ createdAt: 1 })
      .limit(200);

    res.json({
      success: true,
      messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
