const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
    },

    lastHeartbeat: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["Online", "Offline"],
      default: "Offline",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Device", deviceSchema);