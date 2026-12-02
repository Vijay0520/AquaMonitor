const express = require("express");
const router = express.Router();

const {
  addReading,
  getLatestReadings,
  getSensorStatus,
  getReadingHistory,
  getConsumption,
} = require("../controllers/sensorController");

// Save sensor reading
router.post("/readings", addReading);

// Get latest reading from each sensor
router.get("/latest", getLatestReadings);

// Get sensor status
router.get("/status", getSensorStatus);

// Get historical readings
router.get("/history", getReadingHistory);

// Get actual water consumption
router.get("/consumption", getConsumption);

module.exports = router;