import mongoose from "mongoose";
import SkillRequest from "../models/SkillRequest.js";
import { findAccount, normalizeRole } from "../utils/accounts.js";
import { notifyUser } from "../utils/pushNotifications.js";
import { getUserRoom } from "../sockets/sockets.js";

function toIdentity(account) {
  return {
    id: String(account._id),
    email: account.email,
    name: account.name,
    role: normalizeRole(account.role),
  };
}

async function serializeRequest(request) {
  const [fromAccount, toAccount] = await Promise.all([
    findAccount(request.fromId, request.fromRole),
    findAccount(request.toId, request.toRole),
  ]);

  return {
    id: String(request._id),
    from: fromAccount ? toIdentity(fromAccount) : null,
    to: toAccount ? toIdentity(toAccount) : null,
    skill: request.skill,
    status: request.status,
    createdAt: request.createdAt,
  };
}

function validRole(role) {
  return ["student", "teacher"].includes(normalizeRole(role));
}

export const listRequests = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const userRole = normalizeRole(req.user.role);
    const requests = await SkillRequest.find({
      $or: [
        { fromId: userId, fromRole: userRole },
        { toId: userId, toRole: userRole },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(500);

    return res.status(200).json({
      success: true,
      requests: await Promise.all(requests.map(serializeRequest)),
    });
  } catch (error) {
    console.error("Unable to load skill requests:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load skill requests.",
    });
  }
};

export const createRequest = async (req, res) => {
  try {
    const { recipientId, recipientRole, skill } = req.body || {};
    const fromRole = normalizeRole(req.user.role);
    const toRole = normalizeRole(recipientRole);
    const cleanSkill = typeof skill === "string" ? skill.trim() : "";

    if (
      !mongoose.isValidObjectId(req.user.id) ||
      !mongoose.isValidObjectId(recipientId) ||
      !validRole(toRole) ||
      !cleanSkill ||
      cleanSkill.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid recipient and skill are required.",
      });
    }

    if (String(req.user.id) === String(recipientId) && fromRole === toRole) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a request to yourself.",
      });
    }

    const recipient = await findAccount(recipientId, toRole);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: "The requested member could not be found.",
      });
    }

    const existing = await SkillRequest.findOne({
      fromId: req.user.id,
      fromRole,
      toId: recipientId,
      toRole,
      skill: { $regex: `^${cleanSkill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      status: { $in: ["Pending", "Accepted"] },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A pending or accepted request already exists for this skill.",
        request: await serializeRequest(existing),
      });
    }

    const request = await SkillRequest.create({
      fromId: req.user.id,
      fromRole,
      toId: recipientId,
      toRole,
      skill: cleanSkill,
    });

    const notification = {
      title: "New skill request",
      body: `${req.user.name || "A SkillSwap member"} requested ${cleanSkill}.`,
      url: "/requests",
      type: "request",
      eventId: String(request._id),
    };
    req.app
      .get("io")
      ?.to(getUserRoom(recipientId, toRole))
      .emit("notification:new", notification);

    await notifyUser({
      id: recipientId,
      role: toRole,
      ...notification,
    });

    return res.status(201).json({
      success: true,
      request: await serializeRequest(request),
    });
  } catch (error) {
    console.error("Unable to create skill request:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to send the skill request.",
    });
  }
};

export const updateRequest = async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Skill request ID is invalid.",
      });
    }

    if (!["Accepted", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Request status must be Accepted or Rejected.",
      });
    }

    const request = await SkillRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Skill request not found.",
      });
    }

    if (
      String(request.toId) !== String(req.user.id) ||
      request.toRole !== normalizeRole(req.user.role)
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the recipient can update this request.",
      });
    }

    if (request.status !== "Pending") {
      return res.status(409).json({
        success: false,
        message: "Only pending requests can be updated.",
      });
    }

    request.status = status;
    await request.save();

    const accepted = status === "Accepted";
    const notification = {
      title: accepted ? "Skill request accepted" : "Skill request declined",
      body: accepted
        ? `Your request for ${request.skill} was accepted.`
        : `Your request for ${request.skill} was declined.`,
      url: "/requests",
      type: accepted ? "request_accepted" : "request_rejected",
      eventId: `${request._id}:${status}`,
    };
    req.app
      .get("io")
      ?.to(getUserRoom(request.fromId, request.fromRole))
      .emit("notification:new", notification);

    await notifyUser({
      id: request.fromId,
      role: request.fromRole,
      ...notification,
    });

    return res.status(200).json({
      success: true,
      request: await serializeRequest(request),
    });
  } catch (error) {
    console.error("Unable to update skill request:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update the skill request.",
    });
  }
};

export const deleteRequest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Skill request ID is invalid.",
      });
    }

    const request = await SkillRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Skill request not found.",
      });
    }

    const currentId = String(req.user.id);
    const currentRole = normalizeRole(req.user.role);
    const isParticipant =
      (String(request.fromId) === currentId && request.fromRole === currentRole) ||
      (String(request.toId) === currentId && request.toRole === currentRole);
    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this skill request.",
      });
    }

    await request.deleteOne();
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Unable to delete skill request:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete the skill request.",
    });
  }
};
