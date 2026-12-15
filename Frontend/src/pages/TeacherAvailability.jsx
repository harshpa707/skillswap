import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import {
  getMyAvailability,
  saveAvailability,
} from "../services/sessionService";

const getTodayInIndia = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const formatAvailabilityDate = (date) =>
  new Date(`${date}T12:00:00+05:30`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const TeacherAvailability = () => {
  const { user } = useAuth();
  const isTeacher = user?.role?.toLowerCase() === "teacher";
  const today = getTodayInIndia();

  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("11:00");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isTeacher) return;

    const loadAvailability = async () => {
      try {
        const { data } = await getMyAvailability();
        setDates(data.availability?.dates || []);
      } catch (loadError) {
        setError(
          loadError.response?.data?.message ||
            "Unable to load availability."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAvailability();
  }, [isTeacher]);

  const addDateSlot = () => {
    setMessage("");
    setError("");

    if (!selectedDate) {
      setError("Please select a date.");
      return;
    }

    if (selectedDate < today) {
      setError("Past dates are not allowed.");
      return;
    }

    if (
      !startTime ||
      !endTime ||
      endTime <= startTime ||
      toMinutes(endTime) - toMinutes(startTime) < 60
    ) {
      setError("Each available time must allow a full 60-minute session.");
      return;
    }

    const existing = dates.find((item) => item.date === selectedDate);
    const newSlot = { startTime, endTime };

    if (existing) {
      if (existing.slots.length >= 12) {
        setError("You can add up to 12 slots per date.");
        return;
      }

      const overlaps = existing.slots.some(
        (slot) =>
          startTime < slot.endTime && endTime > slot.startTime
      );

      if (overlaps) {
        setError("This time overlaps an existing slot.");
        return;
      }

      setDates((previous) =>
        previous
          .map((item) =>
            item.date === selectedDate
              ? {
                  ...item,
                  slots: [...item.slots, newSlot].sort((a, b) =>
                    a.startTime.localeCompare(b.startTime)
                  ),
                }
              : item
          )
          .sort((a, b) => a.date.localeCompare(b.date))
      );
    } else {
      setDates((previous) =>
        [...previous, { date: selectedDate, slots: [newSlot] }].sort(
          (a, b) => a.date.localeCompare(b.date)
        )
      );
    }

    setMessage("Time slot added. Save your schedule.");
  };

  const removeSlot = (date, slotIndex) => {
    setDates((previous) =>
      previous
        .map((item) =>
          item.date === date
            ? {
                ...item,
                slots: item.slots.filter((_, index) => index !== slotIndex),
              }
            : item
        )
        .filter((item) => item.slots.length > 0)
    );
    setMessage("Slot removed. Save your schedule to apply the change.");
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const { data } = await saveAvailability({ dates });
      setDates(data.availability?.dates || []);
      setMessage("Availability saved successfully.");
    } catch (saveError) {
      setError(
        saveError.response?.data?.message ||
          "Unable to save availability."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isTeacher) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return <div className="session-loading">Loading availability...</div>;
  }

  return (
    <div className="session-page">
      <div className="session-header">
        <div>
          <span className="session-eyebrow">TEACHER DASHBOARD</span>
          <h2>My Availability</h2>
          <p>
            Add the exact dates and times when students can book a
            60-minute session with you.
          </p>
        </div>

        <div className="availability-timezone">
          <i className="bi bi-globe2"></i>
          India Standard Time (IST)
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="booking-main mb-4">
        <h5 className="mb-3">Add Available Time</h5>

        <div className="row g-3 align-items-end">
          <div className="col-md-3">
            <label className="form-label">Session Date</label>
            <input
              type="date"
              className="form-control"
              min={today}
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Available From</label>
            <input
              type="time"
              className="form-control"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Available Until</label>
            <input
              type="time"
              className="form-control"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
            />
          </div>

          <div className="col-md-3">
            <button
              type="button"
              className="session-outline-btn w-100"
              onClick={addDateSlot}
            >
              <i className="bi bi-plus-circle"></i>
              Add Time
            </button>
          </div>
        </div>
      </div>

      <h4 className="mb-3">Your Schedule</h4>

      {dates.length === 0 ? (
        <div className="session-empty">
          <i className="bi bi-calendar-x"></i>
          <h5>No dates added yet</h5>
          <p>Add the dates and time ranges when you are available.</p>
        </div>
      ) : (
        <div className="availability-list">
          {dates.map((item) => (
            <div className="availability-card p-3" key={item.date}>
              <h5>{formatAvailabilityDate(item.date)}</h5>

              {item.slots.map((slot, index) => (
                <div
                  key={`${slot.startTime}-${index}`}
                  className="availability-slot"
                >
                  <span>
                    {slot.startTime} – {slot.endTime}
                  </span>
                  <button
                    type="button"
                    className="remove-slot-btn"
                    aria-label={`Remove ${slot.startTime} to ${slot.endTime}`}
                    onClick={() => removeSlot(item.date, index)}
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="availability-footer">
        <button
          type="button"
          className="session-primary-btn"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Availability"}
        </button>
      </div>
    </div>
  );
};

export default TeacherAvailability;
