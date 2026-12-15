
import mongoose from "mongoose";

import Teacher from "../models/Teacher.js";
import LearningSession from "../models/LearningSession.js";

import {
  findAccount,
  normalizeRole,
} from "../utils/accounts.js";
import { getUserRoom } from "../sockets/sockets.js";
import { notifyUser } from "../utils/pushNotifications.js";

// Time helpers
const isValidTime = (time) =>
  typeof time === "string" &&
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

const isValidDate = (date) =>
  typeof date === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(`${date}T00:00:00.000Z`)) &&
  new Date(`${date}T00:00:00.000Z`)
    .toISOString()
    .startsWith(date);

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const getZonedParts = (date, timezone) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );
};

const getDateInTimezone = (date, timezone) => {
  const { year, month, day } = getZonedParts(date, timezone);
  return `${year}-${month}-${day}`;
};

export const updateAvailability = async (req, res) => {
  try {
    if (normalizeRole(req.user.role) !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can update availability.",
      });
    }

    const { dates } = req.body || {};

    if (
      !Array.isArray(dates) ||
      dates.length > 365
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid availability dates.",
      });
    }

    const timezone = "Asia/Kolkata";
    const today = getDateInTimezone(new Date(), timezone);
    const usedDates = new Set();
    const normalizedDates = [];

    for (const item of dates) {
      if (
        !item ||
        !isValidDate(item.date) ||
        item.date < today ||
        usedDates.has(item.date) ||
        !Array.isArray(item.slots) ||
        item.slots.length === 0 ||
        item.slots.length > 12 ||
        item.slots.some(
          (slot) =>
            !slot ||
            !isValidTime(slot.startTime) ||
            !isValidTime(slot.endTime)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid date or time slots.",
        });
      }

      usedDates.add(item.date);

      const sortedSlots = [...item.slots].sort(
        (a, b) => {
          if (!isValidTime(a.startTime) || !isValidTime(b.startTime)) {
            return 0;
          }

          return toMinutes(a.startTime) - toMinutes(b.startTime);
        }
      );

      for (let i = 0; i < sortedSlots.length; i++) {
        const slot = sortedSlots[i];

        if (
          !isValidTime(slot.startTime) ||
          !isValidTime(slot.endTime) ||
          toMinutes(slot.endTime) - toMinutes(slot.startTime) < 60
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid availability start or end time.",
          });
        }

        if (
          i > 0 &&
          toMinutes(sortedSlots[i - 1].endTime) >
            toMinutes(slot.startTime)
        ) {
          return res.status(400).json({
            success: false,
            message: "Availability time slots cannot overlap.",
          });
        }
      }

      normalizedDates.push({
        date: item.date,
        slots: sortedSlots.map(({ startTime, endTime }) => ({
          startTime,
          endTime,
        })),
      });
    }

    const teacher = await Teacher.findById(req.user.id);

    if (!teacher || teacher.isBlocked) {
      return res.status(404).json({
        success: false,
        message: "Teacher account not found or unavailable.",
      });
    }

    teacher.availability = {
      timezone,
      dates: normalizedDates.sort((a, b) =>
        a.date.localeCompare(b.date)
      ),
    };

    await teacher.save();

    return res.status(200).json({
      success: true,
      message: "Availability saved successfully.",
      availability: teacher.availability,
    });
  } catch (error) {
    console.error("Update availability:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save availability.",
    });
  }
};

export const getAvailability = async (req, res) => {
  try {
    let teacherId = req.params.teacherId;

    if (teacherId === "me") {
      if (normalizeRole(req.user.role) !== "teacher") {
        return res.status(403).json({
          success: false,
          message: "Only teachers can view their availability settings.",
        });
      }

      teacherId = req.user.id;
    }

    if (!mongoose.isValidObjectId(teacherId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher ID.",
      });
    }

    const teacher = await Teacher.findById(teacherId)
      .select("availability name profileImage isBlocked");

    if (!teacher || teacher.isBlocked) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found.",
      });
    }

    const timezone =
      teacher.availability?.timezone || "Asia/Kolkata";
    const bookedSessions = await LearningSession.find({
      teacherId,
      status: { $in: ["Pending", "Confirmed"] },
      endAt: { $gt: new Date() },
    }).select("startAt endAt");

    return res.status(200).json({
      success: true,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        profileImage: teacher.profileImage,
      },
      availability: teacher.availability || {
        timezone,
        dates: [],
      },
      bookedSlots: bookedSessions.map((session) => ({
        startAt: session.startAt,
        endAt: session.endAt,
      })),
    });
  } catch (error) {
    console.error("Get availability:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load availability.",
    });
  }
};

export const bookSession = async (req, res) => {
  try {
    if (normalizeRole(req.user.role) !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can book sessions.",
      });
    }

    const {
      teacherId,
      skill,
      startAt,
      duration = 60,
      message = "",
    } = req.body || {};

    if (
      !mongoose.isValidObjectId(teacherId) ||
      typeof skill !== "string" ||
      !skill.trim() ||
      skill.trim().length > 100 ||
      duration !== 60 ||
      typeof startAt !== "string" ||
      typeof message !== "string" ||
      message.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking information.",
      });
    }

    const start = new Date(startAt);

    if (
      Number.isNaN(start.getTime()) ||
      start.getTime() <= Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a future date and time.",
      });
    }

    const end = new Date(
      start.getTime() + duration * 60 * 1000
    );

    const [teacher, student] = await Promise.all([
      Teacher.findById(teacherId),
      findAccount(req.user.id, "student"),
    ]);

    if (!teacher || teacher.isBlocked) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found or unavailable.",
      });
    }

    if (!student || student.isBlocked) {
      return res.status(404).json({
        success: false,
        message: "Student account not found or unavailable.",
      });
    }

    if (String(teacher._id) === String(student._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot book yourself.",
      });
    }

    const timezone =
      teacher.availability?.timezone || "Asia/Kolkata";

    let startParts;
    let endParts;

    try {
      startParts = getZonedParts(start, timezone);
      endParts = getZonedParts(end, timezone);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher timezone.",
      });
    }

    const startMinutes =
      Number(startParts.hour) * 60 +
      Number(startParts.minute);

    const endMinutes =
      Number(endParts.hour) * 60 +
      Number(endParts.minute);

    const sameLocalDate =
      startParts.year === endParts.year &&
      startParts.month === endParts.month &&
      startParts.day === endParts.day;

    const sessionDate = getDateInTimezone(start, timezone);
    const dateAvailability = teacher.availability?.dates?.find(
      (item) => item.date === sessionDate
    );

    const available = dateAvailability?.slots?.some((slot) => {
      return (
        sameLocalDate &&
        startMinutes >= toMinutes(slot.startTime) &&
        endMinutes <= toMinutes(slot.endTime)
      );
    });

    if (!available) {
      return res.status(400).json({
        success: false,
        message: "Teacher is not available at this time.",
      });
    }

    // Prevent overlapping bookings
    const existingBooking = await LearningSession.findOne({
      teacherId,
      status: { $in: ["Pending", "Confirmed"] },
      startAt: { $lt: end },
      endAt: { $gt: start },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: "This time slot is already booked.",
      });
    }

    const session = await LearningSession.create({
      teacherId,
      studentId: student._id,
      skill: skill.trim(),
      startAt: start,
      endAt: end,
      duration,
      message: message.trim(),
    });

    const io = req.app.get("io");
    const sessionEvent = {
      sessionId: String(session._id),
      status: session.status,
    };

    io
      ?.to(getUserRoom(String(student._id), "student"))
      .emit("session:created", sessionEvent);
    io
      ?.to(getUserRoom(String(teacher._id), "teacher"))
      .emit("session:created", sessionEvent);

    const notification = {
      title: "New session request",
      body: `A student requested a ${duration}-minute ${skill.trim()} session. Review it in My Sessions.`,
      url: "/sessions",
      type: "session",
      eventId: `${session._id}:created`,
    };
    io
      ?.to(getUserRoom(String(teacher._id), "teacher"))
      .emit("notification:new", notification);

    await notifyUser({
      id: teacher._id,
      role: "teacher",
      ...notification,
    });

    return res.status(201).json({
      success: true,
      message: "Booking request sent successfully.",
      session,
    });
  } catch (error) {
    console.error("Book session:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to book session.",
    });
  }
};

export const getMySessions = async (req, res) => {
  try {
    const role = normalizeRole(req.user.role);

    if (!["student", "teacher"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Invalid account role.",
      });
    }

    const filter =
      role === "teacher"
        ? { teacherId: req.user.id }
        : { studentId: req.user.id };

    const sessions = await LearningSession.find(filter)
      .populate("teacherId", "name email profileImage")
      .sort({ startAt: 1 })
      .limit(200)
      .lean();

    const populatedSessions = await Promise.all(
      sessions.map(async (session) => {
        const student = await findAccount(
          session.studentId,
          "student",
          "name profileImage"
        );
        const teacher = session.teacherId;

        return {
          ...session,

          teacher: teacher
            ? {
                id: String(teacher._id),
                name: teacher.name,
                email: teacher.email,
                profileImage: teacher.profileImage,
              }
            : null,

          student: student
            ? {
                id: String(student._id),
                name: student.name,
                profileImage: student.profileImage,
              }
            : null,
        };
      })
    );

    return res.status(200).json({
      success: true,
      role,
      total: populatedSessions.length,
      sessions: populatedSessions,
    });
  } catch (error) {
    console.error("Get sessions:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load sessions.",
    });
  }
};

// 5. Update session status
export const updateSessionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session ID.",
      });
    }

    const allowedStatuses = [
      "Confirmed",
      "Rejected",
      "Cancelled",
      "Completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid session status.",
      });
    }

    const session = await LearningSession.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found.",
      });
    }

    const role = normalizeRole(req.user.role);

    const isTeacher =
      role === "teacher" &&
      String(session.teacherId) === String(req.user.id);

    const isStudent =
      role === "student" &&
      String(session.studentId) === String(req.user.id);

    if (!isTeacher && !isStudent) {
      return res.status(403).json({
        success: false,
        message: "You cannot modify this session.",
      });
    }

    // Teacher can accept or reject pending requests
    if (
      ["Confirmed", "Rejected"].includes(status) &&
      (!isTeacher || session.status !== "Pending")
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the teacher can respond to pending requests.",
      });
    }

    // Only teacher can complete a confirmed past session
    if (
      status === "Completed" &&
      (!isTeacher ||
        session.status !== "Confirmed" ||
        session.endAt > new Date())
    ) {
      return res.status(400).json({
        success: false,
        message: "Only past confirmed sessions can be completed.",
      });
    }

    // Either participant can cancel before the session starts
    if (status === "Cancelled") {
      if (
        (!isTeacher && !isStudent) ||
        !["Pending", "Confirmed"].includes(session.status) ||
        session.startAt <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "This session cannot be cancelled.",
        });
      }
    }

    session.status = status;
    await session.save();

    const io = req.app.get("io");
    const sessionEvent = {
      sessionId: String(session._id),
      status: session.status,
    };
    const teacherRoom = getUserRoom(
      String(session.teacherId),
      "teacher"
    );
    const studentRoom = getUserRoom(
      String(session.studentId),
      "student"
    );

    io?.to(teacherRoom).emit("session:updated", sessionEvent);
    io?.to(studentRoom).emit("session:updated", sessionEvent);

    if (["Confirmed", "Rejected", "Cancelled"].includes(status)) {
      const recipient =
        status === "Cancelled" && isStudent
          ? { id: session.teacherId, role: "teacher" }
          : { id: session.studentId, role: "student" };
      const notification = {
        title:
          status === "Confirmed"
            ? "Session confirmed"
            : status === "Rejected"
              ? "Session request declined"
              : "Session cancelled",
        body:
          status === "Confirmed"
            ? "Your teacher confirmed the session. Check My Sessions for the date and time."
            : status === "Rejected"
              ? "Your teacher declined the session request."
              : "The session was cancelled. Check My Sessions for details.",
        url: "/sessions",
        type: "session",
        eventId: `${session._id}:${status}`,
      };

      io
        ?.to(getUserRoom(String(recipient.id), recipient.role))
        .emit("notification:new", notification);
      await notifyUser({ ...recipient, ...notification });
    }

    return res.status(200).json({
      success: true,
      message: `Session ${status.toLowerCase()} successfully.`,
      session,
    });
  } catch (error) {
    console.error("Update session status:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update session.",
    });
  }
};
