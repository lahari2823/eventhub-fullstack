
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  })
);

app.use(express.json());

// Authentication routes
app.use("/api/auth", require("./routes/authRoutes"));

// Event routes
app.use("/api/events", require("./routes/eventRoutes"));

// Booking routes
app.use("/api/bookings", require("./routes/bookingRoutes"));

// Test authentication API
app.get("/api/auth/test", (req, res) => {
  res.send("Authentication API is Working!");
});

// Home route
app.get("/", (req, res) => {
  res.send("EventHub Backend is Running!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
