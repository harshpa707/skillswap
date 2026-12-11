import mongoose from "mongoose";
import SkillMessage from "../models/SkillMessage.js";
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

async function serializeMessage(message) {
  const [fromAccount, toAccount] = await Promise.all([
    findAccount(message.fromId, message.fromRole),
    findAccount(message.toId, message.toRole),
  ]);

  return {
    id: String(message._id),
    from: fromAccount ? toIdentity(fromAccount) : null,
    to: toAccount ? toIdentity(toAccount) : null,
    text: message.text,
    createdAt: message.createdAt,
  };
}

async function hasAcceptedConnection(firstId, firstRole, secondId, secondRole) {
  return Boolean(
    await SkillRequest.exists({
      status: "Accepted",
      $or: [
        {
          fromId: firstId,
          fromRole: firstRole,
          toId: secondId,
          toRole: secondRole,
        },
        {
          fromId: secondId,
          fromRole: secondRole,
          toId: firstId,
          toRole: firstRole,
        },
      ],
    })
  );
}

export const listMessages = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const userRole = normalizeRole(req.user.role);
    const messages = await SkillMessage.find({
      $or: [
        { fromId: userId, fromRole: userRole },
        { toId: userId, toRole: userRole },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(500);

    return res.status(200).json({
      success: true,
      messages: await Promise.all(messages.reverse().map(serializeMessage)),
    });
  } catch (error) {
    console.error("Unable to load messages:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load messages.",
    });
  }
};

export const createMessage = async (req, res) => {
  try {
    const { recipientId, recipientRole, text } = req.body || {};
    const fromId = req.user.id;
    const fromRole = normalizeRole(req.user.role);
    const toRole = normalizeRole(recipientRole);
    const cleanText = typeof text === "string" ? text.trim() : "";

    if (
      !mongoose.isValidObjectId(fromId) ||
      !mongoose.isValidObjectId(recipientId) ||
      !["student", "teacher"].includes(toRole) ||
      !cleanText ||
      cleanText.length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid recipient and message are required.",
      });
    }

    if (String(fromId) === String(recipientId) && fromRole === toRole) {
      return res.status(400).json({
        success: false,
        message: "You cannot message yourself.",
      });
    }

    const [recipient, connected] = await Promise.all([
      findAccount(recipientId, toRole),
      hasAcceptedConnection(fromId, fromRole, recipientId, toRole),
    ]);
    if (!recipient || !connected) {
      return res.status(403).json({
        success: false,
        message: "Messages are available only between accepted connections.",
      });
    }

    const message = await SkillMessage.create({
      fromId,
      fromRole,
      toId: recipientId,
      toRole,
      text: cleanText,
    });
    const serializedMessage = await serializeMessage(message);
    const io = req.app.get("io");

    if (io) {
      io.to(getUserRoom(fromId, fromRole))
        .to(getUserRoom(recipientId, toRole))
        .emit("message:new", serializedMessage);
    }

    const notification = {
      title: "New SkillSwap message",
      body: `${req.user.name || "A SkillSwap member"} sent you a message.`,
      url: "/messages",
      type: "message",
      eventId: serializedMessage.id,
    };
    io?.to(getUserRoom(recipientId, toRole)).emit("notification:new", notification);

    await notifyUser({
      id: recipientId,
      role: toRole,
      ...notification,
    });

    return res.status(201).json({
      success: true,
      message: serializedMessage,
    });
  } catch (error) {
    console.error("Unable to send message:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to send your message.",
    });
  }
};
