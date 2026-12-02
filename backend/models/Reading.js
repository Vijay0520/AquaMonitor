const mongoose = require("mongoose");

const readingSchema = new mongoose.Schema(
  {
    sensorId: {
      type: String,
      required: true,
    },

    flowRate: {
      type: Number,
      required: true,
      min: 0,
    },

    totalVolume: {
      type: Number,
      default: 0,
      min: 0,
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Reading = mongoose.model("Reading", readingSchema);

module.exports = Reading;