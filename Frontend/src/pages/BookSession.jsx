import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getAvailability,
  bookSession,
} from "../services/sessionService";

const SESSION_DURATION = 60;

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

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const formatTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
    minutes % 60
  ).padStart(2, "0")}`;

const toIndianISOString = (date, time) =>
  new Date(`${date}T${time}:00+05:30`).toISOString();

const formatSessionDate = (date) => {
  if (!date) return "Not selected";

  return new Date(`${date}T12:00:00+05:30`).toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  );
};

const getAvailableSlots = (date, ranges, bookedSlots) => {
  if (!date || !Array.isArray(ranges)) return [];

  const slots = [];

  ranges.forEach((range) => {
    let startMinutes = toMinutes(range.startTime);
    const endMinutes = toMinutes(range.endTime);

    while (startMinutes + SESSION_DURATION <= endMinutes) {
      const startTime = formatTime(startMinutes);
      const endTime = formatTime(startMinutes + SESSION_DURATION);
      const startAt = toIndianISOString(date, startTime);
      const endAt = toIndianISOString(date, endTime);
      const startDate = new Date(startAt);
      const endDate = new Date(endAt);
      const isBooked = bookedSlots.some(
        (booking) =>
          new Date(booking.startAt) < endDate &&
          new Date(booking.endAt) > startDate
      );

      if (startDate.getTime() > Date.now() && !isBooked) {
        slots.push(startTime);
      }

      startMinutes += SESSION_DURATION;
    }
  });

  return [...new Set(slots)].sort();
};

const BookSession = () => {
  const { teacherId } = useParams();
  const [teacher, setTeacher] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [skill, setSkill] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const today = getTodayInIndia();

  const loadTeacherSchedule = useCallback(async () => {
    try {
      const { data } = await getAvailability(teacherId);
      setError("");
      setTeacher(data.teacher);
      setAvailability(data.availability?.dates || []);
      setBookedSlots(data.bookedSlots || []);
    } catch (loadError) {
      setError(
        loadError.response?.data?.message ||
          "Unable to load teacher schedule."
      );
    } finally {
      setLoading(false);
    }
  }, [teacherId]);

  useEffect(() => {
    let ignore = false;

    getAvailability(teacherId)
      .then(({ data }) => {
        if (ignore) return;
        setError("");
        setTeacher(data.teacher);
        setAvailability(data.availability?.dates || []);
        setBookedSlots(data.bookedSlots || []);
      })
      .catch((loadError) => {
        if (ignore) return;
        setError(
          loadError.response?.data?.message ||
            "Unable to load teacher schedule."
        );
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [teacherId]);

  const openDates = useMemo(
    () =>
      availability
        .filter(
          (item) =>
            item.date >= today &&
            getAvailableSlots(item.date, item.slots, bookedSlots).length > 0
        )
        .sort((first, second) =>
          first.date.localeCompare(second.date)
        ),
    [availability, bookedSlots, today]
  );

  const selectedDay = availability.find(
    (item) => item.date === selectedDate
  );

  const availableSlots = useMemo(
    () =>
      getAvailableSlots(
        selectedDate,
        selectedDay?.slots,
        bookedSlots
      ),
    [bookedSlots, selectedDate, selectedDay]
  );

  const handleBooking = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedDate || !selectedTime || !skill.trim()) {
      setError("Please select a date, time and skill.");
      return;
    }

    try {
      setBooking(true);
      const { data } = await bookSession({
        teacherId,
        skill: skill.trim(),
        startAt: toIndianISOString(selectedDate, selectedTime),
        duration: SESSION_DURATION,
        message,
      });

      setSuccess(
        data.message || "Booking request sent successfully."
      );
      setSelectedTime("");
      setMessage("");
      await loadTeacherSchedule();
    } catch (bookingError) {
      setError(
        bookingError.response?.data?.message ||
          "Unable to book this session."
      );
      await loadTeacherSchedule();
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return <div className="session-loading">Loading teacher schedule...</div>;
  }

  return (
    <div className="session-page">
      <div className="session-header">
        <div>
          <span className="session-eyebrow">LEARNING SESSION</span>
          <h2>Book a Learning Session</h2>
          <p>
            {teacher?.name
              ? `Choose a date and time available with ${teacher.name}.`
              : "Choose a suitable date and time with your teacher."}
          </p>
        </div>

        <div className="availability-timezone">
          <i className="bi bi-clock"></i>
          IST (UTC +05:30)
        </div>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="booking-layout">
        <form className="booking-main" onSubmit={handleBooking}>
          <div className="booking-section">
            <h5>
              <span>01</span> Select Your Skill
            </h5>
            <label className="form-label" htmlFor="booking-skill">
              Skill to learn
            </label>
            <input
              id="booking-skill"
              type="text"
              className="form-control"
              placeholder="Example: React.js, Node.js..."
              value={skill}
              onChange={(event) => setSkill(event.target.value)}
              required
              maxLength={100}
            />
          </div>

          <div className="booking-section">
            <h5>
              <span>02</span> Teacher&apos;s Available Dates
            </h5>

            {openDates.length > 0 ? (
              <div className="booking-date-options">
                {openDates.map((item) => (
                  <button
                    type="button"
                    key={item.date}
                    className={
                      selectedDate === item.date
                        ? "booking-date-option active"
                        : "booking-date-option"
                    }
                    aria-pressed={selectedDate === item.date}
                    onClick={() => {
                      setSelectedDate(item.date);
                      setSelectedTime("");
                    }}
                  >
                    <i className="bi bi-calendar3"></i>
                    {formatSessionDate(item.date)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-muted mb-0">
                The teacher has no upcoming available dates with open
                60-minute slots.
              </p>
            )}
          </div>

          <div className="booking-section">
            <h5>
              <span>03</span> Available 60-Minute Slots
            </h5>

            {!selectedDate ? (
              <p className="text-muted">
                Select one of the teacher&apos;s available dates above.
              </p>
            ) : availableSlots.length === 0 ? (
              <p className="text-muted">
                No open session times remain for this date.
              </p>
            ) : (
              <div className="time-slot-grid">
                {availableSlots.map((time) => (
                  <button
                    type="button"
                    key={time}
                    className={
                      selectedTime === time
                        ? "time-slot active"
                        : "time-slot"
                    }
                    aria-pressed={selectedTime === time}
                    onClick={() => setSelectedTime(time)}
                  >
                    <i className="bi bi-clock"></i>
                    {time} – {formatTime(toMinutes(time) + SESSION_DURATION)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="booking-section">
            <h5>
              <span>04</span> Message to Teacher
            </h5>
            <textarea
              className="form-control"
              rows="4"
              maxLength={500}
              placeholder="Tell the teacher what you want to learn..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>

          <button
            type="submit"
            className="session-primary-btn w-100"
            disabled={booking || !selectedTime}
          >
            {booking ? "Sending Request..." : "Confirm Booking Request"}
          </button>
        </form>

        <aside className="booking-summary">
          <h5>Session Summary</h5>

          <div className="summary-item">
            <span>Teacher</span>
            <strong>{teacher?.name || "Teacher"}</strong>
          </div>

          <div className="summary-item">
            <span>Skill</span>
            <strong>{skill || "Not selected"}</strong>
          </div>

          <div className="summary-item">
            <span>Attend on</span>
            <strong>{formatSessionDate(selectedDate)}</strong>
          </div>

          <div className="summary-item">
            <span>Time (IST)</span>
            <strong>
              {selectedTime
                ? `${selectedTime} – ${formatTime(
                    toMinutes(selectedTime) + SESSION_DURATION
                  )}`
                : "Not selected"}
            </strong>
          </div>

          <div className="summary-item">
            <span>Duration</span>
            <strong>{SESSION_DURATION} minutes</strong>
          </div>

          <div className="summary-note">
            <i className="bi bi-info-circle"></i>
            Your booking request stays pending until the teacher accepts it.
          </div>
        </aside>
      </div>
    </div>
  );
};

export default BookSession;
