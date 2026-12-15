import api from "./api";

export const saveAvailability = (data) =>
  api.patch("/sessions/availability", data);

export const getMyAvailability = () =>
  api.get("/sessions/availability/me");

export const getAvailability = (teacherId) =>
  api.get(`/sessions/availability/${teacherId}`);

export const bookSession = (data) =>
  api.post("/sessions/book", data);

export const getMySessions = () =>
  api.get("/sessions/my");

export const updateSessionStatus = (id, status) =>
  api.patch(`/sessions/${id}/status`, { status });