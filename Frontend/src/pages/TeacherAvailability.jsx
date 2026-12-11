
import { useEffect, useState } from "react";
import {
  saveAvailability,
  getAvailability,
} from "../services/sessionService";


const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const createSchedule = () =>
  days.map((_, index) => ({
    dayOfWeek: index,
    enabled: false,
    slots: [],
  }));

const TeacherAvailability = () => {
  const [schedule, setSchedule] = useState(createSchedule);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const response = await getAvailability(
          "me"
        );

        if (response.data.availability?.weeklySchedule) {
          const saved = response.data.availability.weeklySchedule;

          setSchedule(
            createSchedule().map((day) => {
              const existing = saved.find(
                (item) => item.dayOfWeek === day.dayOfWeek
              );

              return existing
                ? {
                    ...day,
                    ...existing,
                    slots: existing.slots || [],
                  }
                : day;
            })
          );
        }
      } catch (err) {
        // A missing schedule is treated as an empty schedule.
        setError(
          err.response?.status === 404
            ? ""
            : "Unable to load availability."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, []);

  const updateDay = (dayIndex, changes) => {
    setSchedule((previous) =>
      previous.map((day) =>
        day.dayOfWeek === dayIndex
          ? { ...day, ...changes }
          : day
      )
    );
  };

  const addSlot = (dayIndex) => {
    const day = schedule[dayIndex];

    updateDay(dayIndex, {
      enabled: true,
      slots: [
        ...day.slots,
        {
          startTime: "10:00",
          endTime: "11:00",
        },
      ],
    });
  };

  const updateSlot = (dayIndex, slotIndex, field, value) => {
    const updatedSlots = schedule[dayIndex].slots.map(
      (slot, index) =>
        index === slotIndex
          ? { ...slot, [field]: value }
          : slot
    );

    updateDay(dayIndex, { slots: updatedSlots });
  };

  const removeSlot = (dayIndex, slotIndex) => {
    const updatedSlots = schedule[dayIndex].slots.filter(
      (_, index) => index !== slotIndex
    );

    updateDay(dayIndex, { slots: updatedSlots });
  };

  const handleSave = async () => {
    setMessage("");
    setError("");

    for (const day of schedule) {
      if (!day.enabled && day.slots.length === 0) continue;

      const sorted = [...day.slots].sort(
        (a, b) => a.startTime.localeCompare(b.startTime)
      );

      for (let i = 0; i < sorted.length; i++) {
        const slot = sorted[i];

        if (
          !slot.startTime ||
          !slot.endTime ||
          slot.startTime >= slot.endTime
        ) {
          setError(`Invalid time slot on ${days[day.dayOfWeek]}.`);
          return;
        }

        if (
          i > 0 &&
          sorted[i - 1].endTime > slot.startTime
        ) {
          setError(`Overlapping slots on ${days[day.dayOfWeek]}.`);
          return;
        }
      }
    }

    try {
      setSaving(true);

      const weeklySchedule = schedule.map((day) => ({
        ...day,
        slots: day.enabled ? day.slots : [],
      }));

      await saveAvailability({ weeklySchedule });

      setMessage("Availability saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save availability."
      );
    } finally {
      setSaving(false);
    }
  };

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
            Set your weekly schedule so students can book
            learning sessions with you.
          </p>
        </div>

        <div className="availability-timezone">
          <i className="bi bi-globe2"></i>
          India Standard Time (IST)
        </div>
      </div>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="availability-list">
        {schedule.map((day) => (
          <div className="availability-card" key={day.dayOfWeek}>
            <div className="availability-day">
              <div>
                <h5>{days[day.dayOfWeek]}</h5>
                <small>
                  {day.enabled
                    ? `${day.slots.length} time slot(s)`
                    : "Unavailable"}
                </small>
              </div>

              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={day.enabled}
                  onChange={(e) =>
                    updateDay(day.dayOfWeek, {
                      enabled: e.target.checked,
                    })
                  }
                />
              </div>
            </div>

            {day.enabled && (
              <div className="availability-slots">
                {day.slots.map((slot, index) => (
                  <div className="availability-slot" key={index}>
                    <div>
                      <label>Start Time</label>
                      <input
                        type="time"
                        className="form-control"
                        value={slot.startTime}
                        onChange={(e) =>
                          updateSlot(
                            day.dayOfWeek,
                            index,
                            "startTime",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div>
                      <label>End Time</label>
                      <input
                        type="time"
                        className="form-control"
                        value={slot.endTime}
                        onChange={(e) =>
                          updateSlot(
                            day.dayOfWeek,
                            index,
                            "endTime",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <button
                      type="button"
                      className="remove-slot-btn"
                      onClick={() =>
                        removeSlot(day.dayOfWeek, index)
                      }
                      title="Remove slot"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="add-slot-btn"
                  onClick={() => addSlot(day.dayOfWeek)}
                >
                  <i className="bi bi-plus-circle"></i>
                  Add Time Slot
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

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
