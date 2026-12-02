const Device = require("../models/Device");

const OFFLINE_TIMEOUT = 15;

// ESP32 sends heartbeat
const receiveHeartbeat = async (req, res) => {
  try {
    const { deviceId } = req.body;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: "Device ID is required",
      });
    }

    const device = await Device.findOneAndUpdate(
      { deviceId },
      {
        lastHeartbeat: new Date(),
        status: "Online",
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "ESP32 heartbeat received",
      data: device,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Check ESP32 status
const getDeviceStatus = async (req, res) => {
  try {
    const deviceId = "ESP32_01";

    const device = await Device.findOne({ deviceId });

    if (!device) {
      return res.status(200).json({
        success: true,
        deviceId,
        status: "Offline",
        lastHeartbeat: null,
      });
    }

    const elapsedSeconds =
      (Date.now() - new Date(device.lastHeartbeat).getTime()) / 1000;

    const status =
      elapsedSeconds <= OFFLINE_TIMEOUT ? "Online" : "Offline";

    res.status(200).json({
      success: true,
      deviceId,
      status,
      lastHeartbeat: device.lastHeartbeat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  receiveHeartbeat,
  getDeviceStatus,
};