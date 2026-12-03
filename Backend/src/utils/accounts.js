import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";

export function normalizeRole(role) {
  return typeof role === "string" ? role.toLowerCase() : "";
}

export function modelForRole(role) {
  switch (normalizeRole(role)) {
    case "student":
      return Student;
    case "teacher":
      return Teacher;
    default:
      return null;
  }
}

export async function findAccount(id, role) {
  const Model = modelForRole(role);
  return Model ? Model.findById(id) : null;
}

export function serializeAccount(account, { includePrivate = true } = {}) {
  if (!account) return null;

  const {
    _id,
    __v,
    password,
    email,
    contact,
    cvData,
    cvFileName,
    settings,
    fcmTokens,
    ...fields
  } = account.toObject({ flattenMaps: true });

  return {
    ...fields,
    id: String(_id),
    role: normalizeRole(account.role),
    ...(includePrivate && email ? { email } : {}),
    ...(includePrivate && contact ? { contact } : {}),
    ...(includePrivate ? { cvData, cvFileName, settings } : {}),
  };
}
