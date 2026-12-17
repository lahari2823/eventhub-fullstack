
import { Link, useNavigate } from "react-router-dom";
import "./App.css";

function Profile() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    alert("Logged out successfully!");
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-card">
          <h2>Please Login</h2>
          <p>You must login to view your profile.</p>
          <button
            className="profile-primary-btn"
            onClick={() => navigate("/login")}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const initial = user.name?.charAt(0).toUpperCase() || "U";

  return (
    <div className="profile-page">
      <div className="profile-card">

        <div className="profile-avatar">
          {initial}
        </div>

        <h2>My Profile</h2>

        <p className="profile-welcome">
          Welcome to your EventHub account!
        </p>

        <div className="profile-divider"></div>

        <div className="profile-details">

          <div className="profile-detail-row">
            <span>Name</span>
            <strong>{user.name || "Not available"}</strong>
          </div>

          <div className="profile-detail-row">
            <span>Email</span>
            <strong>{user.email || "Not available"}</strong>
          </div>

          <div className="profile-detail-row">
            <span>Account Status</span>
            <strong className="profile-status">
              Active
            </strong>
          </div>

        </div>

        <Link
          to="/my-bookings"
          className="profile-primary-btn"
        >
          View My Bookings
        </Link>

        <Link to="/" className="profile-home-link">
          Back to Home
        </Link>

        <button
          className="profile-logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>
    </div>
  );
}

export default Profile;
