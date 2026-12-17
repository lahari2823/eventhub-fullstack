
import API_URL from "./api";
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API_URL}/api/events`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Failed to load events");
      }

      setEvents(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/events/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setEvents((previousEvents) =>
        previousEvents.filter((event) => event._id !== id)
      );

      setMessage("Event deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="admin-dashboard">

      <button
        className="admin-back-btn"
        onClick={() => navigate("/")}
      >
        ← Back to Home
      </button>

      <h1>Admin Dashboard</h1>
      <p>Manage all your EventHub events here.</p>

      <Link to="/create-event" className="admin-create-btn">
        + Create New Event
      </Link>

      {message && <p>{message}</p>}

      {loading ? (
        <p>Loading events...</p>
      ) : events.length === 0 ? (
        <p>No events available.</p>
      ) : (
        <div className="admin-events-list">
          {events.map((event) => (
            <div className="admin-event-card" key={event._id}>
              <h3>{event.title}</h3>
              <p>{event.description}</p>
              <p>Location: {event.location}</p>
              <p>
                Date: {new Date(event.date).toLocaleDateString()}
              </p>
              <p>Price: ₹{event.price}</p>

              <div className="admin-event-actions">
                <button
                  onClick={() =>
                    navigate(`/edit-event/${event._id}`)
                  }
                >
                  Edit
                </button>

                <button onClick={() => handleDelete(event._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
