const express = require("express");
const router = express.Router();

const {
  receiveHeartbeat,
  getDeviceStatus,
} = require("../controllers/deviceController");

router.post("/heartbeat", receiveHeartbeat);
router.get("/status", getDeviceStatus);

module.exports = router;