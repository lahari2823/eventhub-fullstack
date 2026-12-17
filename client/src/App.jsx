
import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate
} from "react-router-dom";

import API_URL from "./api";
import Login from "./Login";
import Register from "./Register";
import CreateEvent from "./CreateEvent";
import MyBookings from "./MyBookings";
import Profile from "./Profile";
import EventDetails from "./EventDetails";
import AdminDashboard from "./AdminDashboard";
import EditEvent from "./EditEvent";

import "./App.css";

// ADMIN PROTECTION
function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || !user || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// HOME PAGE
function Home() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  // REFRESH USER INFORMATION
  useEffect(() => {
    const refreshUser = () => {
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
    };

    window.addEventListener("storage", refreshUser);
    window.addEventListener("focus", refreshUser);

    return () => {
      window.removeEventListener("storage", refreshUser);
      window.removeEventListener("focus", refreshUser);
    };
  }, []);

  // FETCH EVENTS
  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API_URL}/api/events`);

      if (!response.ok) {
        throw new Error("Unable to load events");
      }

      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // SEARCH AND CATEGORY FILTER
  const filteredEvents = events.filter((event) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (event.title || "").toLowerCase().includes(search) ||
      (event.location || "").toLowerCase().includes(search) ||
      (event.description || "").toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" ||
      (event.category || "Other") === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // BOOK EVENT
  const handleBooking = async (eventId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first to book an event!");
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
          body: JSON.stringify({ eventId })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      alert("Event booked successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setMenuOpen(false);

    alert("Logged out successfully!");
    navigate("/login");
  };

  // CLOSE MOBILE MENU
  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="app">

      {/* NAVIGATION BAR */}
      <nav className="navbar">

        <h2>
          <Link
            to="/"
            style={{ textDecoration: "none", color: "inherit" }}
            onClick={closeMenu}
          >
            EventHub
          </Link>
        </h2>

        {/* MOBILE MENU BUTTON */}
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        {/* NAVIGATION LINKS */}
        <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>

          <a href="#home" onClick={closeMenu}>
            Home
          </a>

          <a href="#events" onClick={closeMenu}>
            Explore Events
          </a>

          <a href="#about" onClick={closeMenu}>
            About
          </a>

          {user?.role === "admin" && (
            <>
              <Link to="/admin" onClick={closeMenu}>
                Admin Dashboard
              </Link>

              <Link to="/create-event" onClick={closeMenu}>
                Create Event
              </Link>
            </>
          )}

          {user && (
            <>
              <Link to="/my-bookings" onClick={closeMenu}>
                My Bookings
              </Link>

              <Link to="/profile" onClick={closeMenu}>
                My Profile
              </Link>

              <span>
                Welcome, {user.name}
              </span>

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {!user && (
            <>
              <Link to="/login" onClick={closeMenu}>
                Login
              </Link>

              <Link
                to="/register"
                className="register"
                onClick={closeMenu}
              >
                Register
              </Link>
            </>
          )}

        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">

        <h1>
          Discover Events.
          <br />
          Create Memories.
        </h1>

        <p>
          Find amazing events and book your tickets easily.
        </p>

        <a href="#events" className="explore-btn">
          Explore Events
        </a>

      </section>

      {/* EVENTS SECTION */}
      <section className="events" id="events">

        <h2>Upcoming Events</h2>

        <p>
          Discover exciting events happening near you.
        </p>

        <input
          type="text"
          className="event-search"
          placeholder="Search events by name, location or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* CATEGORY FILTERS */}
        <div className="category-filters">

          {[
            "All",
            "Music",
            "Sports",
            "Technology",
            "Education",
            "Parties",
            "Other"
          ].map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category
                  ? "active-category"
                  : ""
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}

        </div>

        {loading && <p>Loading events...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && events.length === 0 && (
          <p>No events available yet.</p>
        )}

        {!loading &&
          !error &&
          events.length > 0 &&
          filteredEvents.length === 0 && (
            <p>No matching events found.</p>
          )}

        {/* EVENT CARDS */}
        <div className="event-container">

          {filteredEvents.map((event) => (

            <div className="event-card" key={event._id}>

              {event.image && (
                <img src={event.image} alt={event.title} />
              )}

              <div className="event-info">

                <span>
                  {event.category || "Other"}
                </span>

                <h3>{event.title}</h3>

                <p>
                  📅 {new Date(event.date).toLocaleString()}
                </p>

                <p>📍 {event.location}</p>

                <p>🎟️ ₹{event.price}</p>

                <p>{event.description}</p>

                <Link
                  to={`/event/${event._id}`}
                  className="view-details-link"
                >
                  View Details
                </Link>

                <button onClick={() => handleBooking(event._id)}>
                  Book Now
                </button>

              </div>
            </div>

          ))}

        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about" id="about">

        <h2>About EventHub</h2>

        <p>
          EventHub makes discovering, organizing and booking
          events simple and convenient.
        </p>

      </section>

      {/* FOOTER */}
      <footer>
        <p>© 2026 EventHub. All rights reserved.</p>
      </footer>

    </div>
  );
}

// MAIN APP
function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* CREATE EVENT - ADMIN ONLY */}
        <Route
          path="/create-event"
          element={
            <AdminRoute>
              <CreateEvent />
            </AdminRoute>
          }
        />

        {/* MY BOOKINGS */}
        <Route
          path="/my-bookings"
          element={<MyBookings />}
        />

        {/* PROFILE */}
        <Route
          path="/profile"
          element={<Profile />}
        />

        {/* EVENT DETAILS */}
        <Route
          path="/event/:id"
          element={<EventDetails />}
        />

        {/* EDIT EVENT - ADMIN ONLY */}
        <Route
          path="/edit-event/:id"
          element={
            <AdminRoute>
              <EditEvent />
            </AdminRoute>
          }
        />

        {/* ADMIN DASHBOARD - ADMIN ONLY */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
