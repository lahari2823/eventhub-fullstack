
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import "./App.css";
import API_URL from "./api";

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH EVENT DETAILS
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/events/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Event not found");
        }

        setEvent(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // BOOK EVENT
  const handleBooking = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first to book this event!");
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ eventId: id })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      alert("Event booked successfully!");
      navigate("/my-bookings");
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <h2>Loading event details...</h2>;
  }

  if (error || !event) {
    return (
      <div className="event-details">
        <h2>{error || "Event not found"}</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="event-details">

      <Link to="/" className="back-link">
        ← Back to Home
      </Link>

      {event.image && (
        <img
          src={event.image}
          alt={event.title}
          className="details-image"
        />
      )}

      <div className="details-content">

        <span className="details-category">
          {event.category || "Other"}
        </span>

        <h1>{event.title}</h1>

        <p>📅 {new Date(event.date).toLocaleString()}</p>

        <p>📍 {event.location}</p>

        <h2>Ticket Price: ₹{event.price}</h2>

        <h3>About This Event</h3>

        <p>{event.description}</p>

        <button onClick={handleBooking}>
          Book Now
        </button>

      </div>
    </div>
  );
}

export default EventDetails;
