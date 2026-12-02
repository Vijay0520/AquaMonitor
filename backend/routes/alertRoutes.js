const express = require("express");
const router = express.Router();

const {
  createAlert,
  getAllAlerts,
  acknowledgeAlert,
  resolveAlert,
} = require("../controllers/alertController");

// Create a new alert
router.post("/", createAlert);

// Get all alerts
router.get("/", getAllAlerts);

// Acknowledge an alert
router.put("/:id/acknowledge", acknowledgeAlert);

// Resolve an alert
router.put("/:id/resolve", resolveAlert);

module.exports = router;