const Reading = require("../models/Reading");

const OFFLINE_TIMEOUT = 60; // seconds

// Receive sensor readings
const addReading = async (req, res) => {
  try {
    const { sensorId, flowRate, totalVolume } = req.body;

    if (!sensorId || flowRate === undefined) {
      return res.status(400).json({
        success: false,
        message: "Sensor ID and flow rate are required",
      });
    }

    if (
      typeof flowRate !== "number" ||
      !Number.isFinite(flowRate) ||
      flowRate < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Flow rate must be a valid non-negative number",
      });
    }

    if (
      totalVolume !== undefined &&
      (typeof totalVolume !== "number" ||
        !Number.isFinite(totalVolume) ||
        totalVolume < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Total volume must be a valid non-negative number",
      });
    }

    const reading = await Reading.create({
      sensorId,
      flowRate,
      totalVolume,
    });

    res.status(201).json({
      success: true,
      message: "Sensor reading saved successfully",
      data: reading,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get the latest reading from each sensor
const getLatestReadings = async (req, res) => {
  try {
    const readings = await Reading.aggregate([
      { $sort: { timestamp: -1 } },
      {
        $group: {
          _id: "$sensorId",
          latestReading: { $first: "$$ROOT" },
        },
      },
      { $replaceRoot: { newRoot: "$latestReading" } },
      { $sort: { sensorId: 1 } },
    ]);

    res.status(200).json({
      success: true,
      count: readings.length,
      data: readings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Check online/offline status of all three sensors
const getSensorStatus = async (req, res) => {
  try {
    const sensorIds = ["Sensor1", "Sensor2", "Sensor3"];

    const statuses = await Promise.all(
      sensorIds.map(async (sensorId) => {
        const latestReading = await Reading.findOne({ sensorId })
          .sort({ timestamp: -1 });

        if (!latestReading) {
          return {
            sensorId,
            status: "Offline",
            lastSeen: null,
          };
        }

        const timeDifference =
          (Date.now() - new Date(latestReading.timestamp).getTime()) / 1000;

        return {
          sensorId,
          status:
            timeDifference <= OFFLINE_TIMEOUT ? "Online" : "Offline",
          lastSeen: latestReading.timestamp,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: statuses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get historical sensor readings
const getReadingHistory = async (req, res) => {
  try {
    const sensorId = req.query.sensorId || "Sensor1";
    const days = Number(req.query.days) || 7;

    if (!Number.isInteger(days) || days < 1 || days > 90) {
      return res.status(400).json({
        success: false,
        message: "Days must be between 1 and 90",
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const readings = await Reading.find({
      sensorId,
      timestamp: { $gte: startDate },
    })
      .sort({ timestamp: 1 })
      .select("sensorId flowRate totalVolume timestamp");

    res.status(200).json({
      success: true,
      sensorId,
      count: readings.length,
      data: readings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get midnight in India time (IST)
const getISTMidnight = (daysAgo = 0) => {
  const indiaDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const [year, month, day] = indiaDate.split("-").map(Number);

  return new Date(
    Date.UTC(year, month - 1, day - daysAgo) - 330 * 60 * 1000
  );
};


// Calculate consumption for one day
const calculateDailyConsumption = async (sensorId, start, end) => {
  const baseline = await Reading.findOne({
    sensorId,
    timestamp: { $lt: start },
  }).sort({ timestamp: -1 });

  const firstReadingOfDay = await Reading.findOne({
    sensorId,
    timestamp: { $gte: start, $lt: end },
  }).sort({ timestamp: 1 });

  const lastReadingOfDay = await Reading.findOne({
    sensorId,
    timestamp: { $gte: start, $lt: end },
  }).sort({ timestamp: -1 });

  if (!firstReadingOfDay || !lastReadingOfDay) {
    return 0;
  }

  // If there is no previous-day reading, use the first
  // reading of this day as the starting baseline.
  const startingVolume = baseline
    ? baseline.totalVolume
    : firstReadingOfDay.totalVolume;

  return Math.max(
    0,
    lastReadingOfDay.totalVolume - startingVolume
  );
};


// Get actual water consumption using Sensor1
const getConsumption = async (req, res) => {
  try {
    const sensorId = "Sensor1";

    const latestReading = await Reading.findOne({ sensorId })
      .sort({ timestamp: -1 });

    const firstReading = await Reading.findOne({ sensorId })
      .sort({ timestamp: 1 });

    if (!latestReading || !firstReading) {
      return res.status(200).json({
        success: true,
        message: "No consumption data available yet",
        sensorId,
        unit: "Litres",
        data: {
          today: 0,
          last7Days: 0,
          weekly: [],
          total: 0,
        },
      });
    }

    const todayStart = getISTMidnight(0);
    const tomorrowStart = getISTMidnight(-1);
    const weekStart = getISTMidnight(6);

    // Today's consumption
    const todayConsumption = await calculateDailyConsumption(
      sensorId,
      todayStart,
      tomorrowStart
    );

    // Generate daily consumption for the last 7 days
    const weeklyData = [];

    for (let i = 6; i >= 0; i--) {
      const start = getISTMidnight(i);
      const end = getISTMidnight(i - 1);

      const consumption = await calculateDailyConsumption(
        sensorId,
        start,
        end
      );

      const date = new Date(start.getTime() + 330 * 60 * 1000);

      const label = date.toLocaleDateString("en-IN", {
        timeZone: "UTC",
        day: "2-digit",
        month: "short",
      });

      weeklyData.push({
        date: label,
        consumption,
      });
    }

    const weeklyTotal = weeklyData.reduce(
      (sum, item) => sum + item.consumption,
      0
    );

    const totalConsumption = Math.max(
      0,
      latestReading.totalVolume - firstReading.totalVolume
    );

    res.status(200).json({
      success: true,
      sensorId,
      unit: "Litres",
      data: {
        today: todayConsumption,
        last7Days: weeklyTotal,
        weekly: weeklyData,
        total: totalConsumption,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


module.exports = {
  addReading,
  getLatestReadings,
  getSensorStatus,
  getReadingHistory,
  getConsumption,
};