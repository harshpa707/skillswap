
import mongoose from "mongoose";

import Teacher from "../models/Teacher.js";
import LearningSession from "../models/LearningSession.js";

import {
  findAccount,
  normalizeRole,
} from "../utils/accounts.js";

// Time helpers
const isValidTime = (time) =>
  typeof time === "string" &&
  /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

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

const weekdayNumbers = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

// 1. Save teacher availability
export const updateAvailability = async (req, res) => {
  try {
    if (normalizeRole(req.user.role) !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can update availability.",
      });
    }

    const { weeklySchedule } = req.body;

    if (
      !Array.isArray(weeklySchedule) ||
      weeklySchedule.length > 7
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid weekly schedule.",
      });
    }

    const usedDays = new Set();

    for (const day of weeklySchedule) {
      if (
        !Number.isInteger(day.dayOfWeek) ||
        day.dayOfWeek < 0 ||
        day.dayOfWeek > 6 ||
        usedDays.has(day.dayOfWeek) ||
        typeof day.enabled !== "boolean" ||
        !Array.isArray(day.slots) ||
        day.slots.length > 12
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid day or time slots.",
        });
      }

      usedDays.add(day.dayOfWeek);

      const sortedSlots = [...day.slots].sort(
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
          toMinutes(slot.startTime) >= toMinutes(slot.endTime)
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid start or end time.",
          });
        }

        if (
          i > 0 &&
          toMinutes(sortedSlots[i - 1].endTime) >
            toMinutes(slot.startTime)
        ) {
          return res.status(400).json({
            success: false,
            message: "Time slots cannot overlap.",
          });
        }
      }
    }

    const teacher = await Teacher.findById(req.user.id);

    if (!teacher || teacher.isBlocked) {
      return res.status(404).json({
        success: false,
        message: "Teacher account not found or unavailable.",
      });
    }

    teacher.availability = {
      timezone: "Asia/Kolkata",
      weeklySchedule: weeklySchedule.map((day) => ({
        dayOfWeek: day.dayOfWeek,
        enabled: day.enabled,
        slots: day.enabled ? day.slots : [],
      })),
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

// 2. Get teacher availability
export const getAvailability = async (req, res) => {
  try {
    const teacherId = req.params.teacherId;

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

    return res.status(200).json({
      success: true,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        profileImage: teacher.profileImage,
      },
      availability: teacher.availability || {
        timezone: "Asia/Kolkata",
        weeklySchedule: [],
      },
    });
  } catch (error) {
    console.error("Get availability:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load availability.",
    });
  }
};

// 3. Book session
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
      duration = 30,
      message = "",
    } = req.body || {};

    if (
      !mongoose.isValidObjectId(teacherId) ||
      typeof skill !== "string" ||
      !skill.trim() ||
      skill.trim().length > 100 ||
      ![30, 60, 90, 120].includes(duration) ||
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

    // Check teacher's timezone and weekly availability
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

    const dayOfWeek = weekdayNumbers[startParts.weekday];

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

    const daySchedule =
      teacher.availability?.weeklySchedule?.find(
        (day) =>
          day.dayOfWeek === dayOfWeek &&
          day.enabled === true
      );

    const available = daySchedule?.slots?.some((slot) => {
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

// 4. Get current user's sessions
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
      .sort({ startAt: 1 })
      .limit(200)
      .lean();

    const populatedSessions = await Promise.all(
      sessions.map(async (session) => {
        const [teacher, student] = await Promise.all([
          findAccount(
            session.teacherId,
            "teacher",
            "name profileImage"
          ),
          findAccount(
            session.studentId,
            "student",
            "name profileImage"
          ),
        ]);

        return {
          ...session,

          teacher: teacher
            ? {
                id: String(teacher._id),
                name: teacher.name,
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
