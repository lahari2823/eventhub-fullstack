
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import "./App.css";
import API_URL from "./api";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // FETCH BOOKINGS
  const fetchBookings = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login to view your bookings.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/bookings/my-bookings`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load bookings");
      }

      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // CANCEL BOOKING
  const handleCancel = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login again to cancel your booking.");
      return;
    }

    setCancellingId(bookingId);

    try {
      const response = await fetch(
        `${API_URL}/api/bookings/cancel/${bookingId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: "Cancelled" }
            : booking
        )
      );

      alert("Booking cancelled successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  // BOOKING COUNTS
  const confirmedCount = bookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "Cancelled"
  ).length;

  return (
    <div className="bookings-page">

      <div className="bookings-header">
        <h1>My Bookings</h1>
        <p>View and manage all your EventHub bookings.</p>

        <div className="booking-actions">
          <Link to="/" className="back-home">
            ← Back to Home
          </Link>

          <button
            className="refresh-bookings"
            onClick={fetchBookings}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Bookings"}
          </button>
        </div>
      </div>

      {!loading && !error && (
        <div className="booking-summary">

          <div className="summary-card">
            <h3>{bookings.length}</h3>
            <p>Total Bookings</p>
          </div>

          <div className="summary-card confirmed-summary">
            <h3>{confirmedCount}</h3>
            <p>Confirmed</p>
          </div>

          <div className="summary-card cancelled-summary">
            <h3>{cancelledCount}</h3>
            <p>Cancelled</p>
          </div>

        </div>
      )}

      {loading && (
        <p className="booking-message">
          Loading your bookings...
        </p>
      )}

      {error && (
        <div className="booking-message error-message">
          <p>{error}</p>

          {!localStorage.getItem("token") && (
            <Link to="/login">Login Now</Link>
          )}

          <button onClick={fetchBookings}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="empty-bookings">
          <h2>No Bookings Yet!</h2>
          <p>You haven't booked any events yet.</p>

          <Link to="/" className="explore-bookings">
            Explore Events
          </Link>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="event-container">

          {bookings.map((booking) => (
            <div className="event-card booking-card" key={booking._id}>

              {booking.event?.image ? (
                <img
                  src={booking.event.image}
                  alt={booking.event.title || "Event"}
                />
              ) : (
                <div className="booking-image-placeholder">
                  EventHub
                </div>
              )}

              <div className="event-info">

                <span className="booking-category">
                  {booking.event?.category || "Event"}
                </span>

                <h3>
                  {booking.event?.title || "Event details unavailable"}
                </h3>

                {booking.event && (
                  <>
                    <p>
                      📅 {new Date(
                        booking.event.date
                      ).toLocaleString()}
                    </p>

                    <p>📍 {booking.event.location}</p>

                    <p>🎟️ ₹{booking.event.price}</p>

                    <p>{booking.event.description}</p>

                    <Link
                      to={`/event/${booking.event._id}`}
                      className="view-details-link"
                    >
                      View Event Details
                    </Link>
                  </>
                )}

                <div className="booking-status-row">
                  <span>Booking Status:</span>

                  <span
                    className={
                      booking.status === "Confirmed"
                        ? "status-confirmed"
                        : "status-cancelled"
                    }
                  >
                    {booking.status}
                  </span>
                </div>

                <p>
                  Booked On:{" "}
                  {new Date(
                    booking.bookingDate || booking.createdAt
                  ).toLocaleDateString()}
                </p>

                {booking.status === "Confirmed" ? (
                  <button
                    className="cancel-booking-btn"
                    onClick={() => handleCancel(booking._id)}
                    disabled={cancellingId === booking._id}
                  >
                    {cancellingId === booking._id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                ) : (
                  <p className="cancelled-message">
                    This booking has been cancelled.
                  </p>
                )}

              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyBookings;
