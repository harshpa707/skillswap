
import CallHistory from "../models/CallHistory.js";

// Get history with a particular user
export const getCallHistory = async (req, res) => {
  try {
    const currentUserId = String(req.user.id);
    const currentUserRole = String(req.user.role).toLowerCase();

    const { peerId, peerRole } = req.query;

    if (!peerId || !peerRole) {
      return res.status(400).json({
        success: false,
        message: "peerId and peerRole are required",
      });
    }

    const normalizedPeerRole = String(peerRole).toLowerCase();

    if (!["student", "teacher"].includes(normalizedPeerRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid peer role",
      });
    }

    if (normalizedPeerRole === currentUserRole) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation",
      });
    }

    const history = await CallHistory.find({
      $or: [
        {
          callerId: currentUserId,
          callerRole: currentUserRole,
          receiverId: String(peerId),
          receiverRole: normalizedPeerRole,
        },
        {
          callerId: String(peerId),
          callerRole: normalizedPeerRole,
          receiverId: currentUserId,
          receiverRole: currentUserRole,
        },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    console.error("Get call history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch call history",
    });
  }
};
