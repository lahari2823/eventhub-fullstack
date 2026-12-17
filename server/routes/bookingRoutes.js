
const express = require("express");
const jwt = require("jsonwebtoken");
const Booking = require("../models/Booking");
const Event = require("../models/Event");

const router = express.Router();

// VERIFY LOGGED-IN USER
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Please login first"
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

// GET ALL BOOKINGS FOR LOGGED-IN USER
router.get("/my-bookings", verifyToken, async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.userId
    })
      .populate("event")
      .sort({ createdAt: -1 });

    res.json(bookings);

  } catch (error) {
    console.error("Fetch Bookings Error:", error);

    res.status(500).json({
      message: "Failed to fetch bookings"
    });
  }
});

// CANCEL A BOOKING
router.put("/cancel/:id", verifyToken, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({
        message: "Booking is already cancelled"
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    res.json({
      message: "Booking cancelled successfully!",
      booking
    });

  } catch (error) {
    console.error("Cancel Booking Error:", error);

    res.status(500).json({
      message: "Failed to cancel booking"
    });
  }
});

// CREATE A BOOKING
router.post("/", verifyToken, async (req, res) => {
  try {
    const { eventId } = req.body;

    if (!eventId) {
      return res.status(400).json({
        message: "Event ID is required"
      });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    // CHECK EXISTING BOOKING
    const existingBooking = await Booking.findOne({
      user: req.userId,
      event: eventId,
      status: "Confirmed"
    });

    if (existingBooking) {
      return res.status(409).json({
        message: "You have already booked this event"
      });
    }

    // SAVE BOOKING
    const booking = await Booking.create({
      user: req.userId,
      event: eventId
    });

    res.status(201).json({
      message: "Event booked successfully!",
      booking
    });

  } catch (error) {
    console.error("Booking Error:", error);

    res.status(500).json({
      message: "Booking failed"
    });
  }
});

module.exports = router;
