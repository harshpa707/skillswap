
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getAvailability,
  bookSession,
} from "../services/sessionService";


const BookSession = () => {
  const { teacherId } = useParams();

  const [availability, setAvailability] = useState(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [skill, setSkill] = useState("");
  const [duration, setDuration] = useState(30);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const response = await getAvailability(teacherId);
        setAvailability(response.data.availability);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load teacher availability."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTeacher();
  }, [teacherId]);

  const availableSlots = useMemo(() => {
    if (!date || !availability?.weeklySchedule) return [];

    // Date is interpreted in India Standard Time.
    const [year, month, day] = date.split("-").map(Number);
    const dayOfWeek = new Date(
      Date.UTC(year, month - 1, day)
    ).getUTCDay();

    const selectedDay = availability.weeklySchedule.find(
      (item) =>
        item.dayOfWeek === dayOfWeek && item.enabled
    );

    if (!selectedDay) return [];

    const slots = [];

    selectedDay.slots.forEach((slot) => {
      const [startHour, startMinute] = slot.startTime
        .split(":")
        .map(Number);

      const [endHour, endMinute] = slot.endTime
        .split(":")
        .map(Number);

      let current = startHour * 60 + startMinute;
      const end = endHour * 60 + endMinute;

      while (current + duration <= end) {
        const hours = String(Math.floor(current / 60)).padStart(2, "0");
        const minutes = String(current % 60).padStart(2, "0");

        const value = `${hours}:${minutes}`;

        const candidate = new Date(
          `${date}T${value}:00+05:30`
        );

        if (candidate.getTime() > Date.now()) {
          slots.push(value);
        }

        current += 30;
      }
    });

    return [...new Set(slots)].sort();
  }, [date, duration, availability]);

  const handleBooking = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!date || !time || !skill.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setBooking(true);

      // Convert selected IST date/time into UTC ISO timestamp.
      const startAt = new Date(
        `${date}T${time}:00+05:30`
      ).toISOString();

      const response = await bookSession({
        teacherId,
        skill,
        startAt,
        duration: Number(duration),
        message,
      });

      setSuccess(
        response.data.message ||
          "Booking request sent successfully!"
      );

      setTime("");
      setMessage("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to book this session."
      );
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return <div className="session-loading">Loading...</div>;
  }

  if (!availability) {
    return (
      <div className="session-page">
        <div className="alert alert-warning">
          Teacher availability is not available.
        </div>
      </div>
    );
  }

  return (
    <div className="session-page">
      <div className="session-header">
        <div>
          <span className="session-eyebrow">LEARNING SESSION</span>
          <h2>Book Your Session</h2>
          <p>Choose a suitable date and time with your teacher.</p>
        </div>

        <div className="availability-timezone">
          <i className="bi bi-clock"></i>
          IST (UTC +05:30)
        </div>
      </div>

      <div className="booking-layout">
        <div className="booking-main">
          {success && (
            <div className="alert alert-success">{success}</div>
          )}

          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          <form onSubmit={handleBooking}>
            <div className="booking-section">
              <h5>
                <span>01</span> Select Your Skill
              </h5>

              <label className="form-label">Skill to learn</label>

              <input
                type="text"
                className="form-control"
                placeholder="Example: React.js, Node.js..."
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                required
                maxLength={100}
              />
            </div>

            <div className="booking-section">
              <h5>
                <span>02</span> Select Date
              </h5>

              <label className="form-label">Choose a date</label>

              <input
                type="date"
                className="form-control"
                min={today}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTime("");
                }}
                required
              />
            </div>

            <div className="booking-section">
              <h5>
                <span>03</span> Select Duration
              </h5>

              <div className="duration-options">
                {[30, 60, 90, 120].map((minutes) => (
                  <button
                    type="button"
                    key={minutes}
                    className={
                      duration === minutes
                        ? "duration-btn active"
                        : "duration-btn"
                    }
                    onClick={() => {
                      setDuration(minutes);
                      setTime("");
                    }}
                  >
                    {minutes} min
                  </button>
                ))}
              </div>
            </div>

            <div className="booking-section">
              <h5>
                <span>04</span> Available Time
              </h5>

              {!date ? (
                <p className="text-muted">
                  Please select a date first.
                </p>
              ) : availableSlots.length === 0 ? (
                <p className="text-muted">
                  No available slots for this date and duration.
                </p>
              ) : (
                <div className="time-slot-grid">
                  {availableSlots.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      className={
                        time === slot
                          ? "time-slot active"
                          : "time-slot"
                      }
                      onClick={() => setTime(slot)}
                    >
                      <i className="bi bi-clock"></i>
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="booking-section">
              <h5>
                <span>05</span> Message to Teacher
              </h5>

              <textarea
                className="form-control"
                rows="4"
                maxLength={500}
                placeholder="Tell the teacher what you want to learn..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="session-primary-btn w-100"
              disabled={booking || !time}
            >
              {booking ? "Sending Request..." : "Confirm Booking Request"}
            </button>
          </form>
        </div>

        <aside className="booking-summary">
          <h5>Booking Summary</h5>

          <div className="summary-item">
            <span>Skill</span>
            <strong>{skill || "Not selected"}</strong>
          </div>

          <div className="summary-item">
            <span>Date</span>
            <strong>{date || "Not selected"}</strong>
          </div>

          <div className="summary-item">
            <span>Time</span>
            <strong>{time || "Not selected"}</strong>
          </div>

          <div className="summary-item">
            <span>Duration</span>
            <strong>{duration} minutes</strong>
          </div>

          <div className="summary-note">
            <i className="bi bi-info-circle"></i>
            Your booking will remain pending until the teacher accepts it.
          </div>
        </aside>
      </div>
    </div>
  );
};

export default BookSession;
