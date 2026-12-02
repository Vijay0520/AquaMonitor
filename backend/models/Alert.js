const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    difference: {
      type: Number,
      required: true,
    },

    severity: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Active", "Acknowledged", "Resolved"],
      default: "Active",
    },

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Alert = mongoose.model("Alert", alertSchema);

module.exports = Alert;