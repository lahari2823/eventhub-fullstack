
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    price: {
      type: Number,
      default: 0
    },

    image: {
      type: String,
      default: ""
    },

    category: {
      type: String,
      enum: [
        "Music",
        "Sports",
        "Technology",
        "Education",
        "Parties",
        "Other"
      ],
      default: "Other"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
