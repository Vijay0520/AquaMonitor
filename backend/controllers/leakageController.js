
const Reading = require("../models/Reading");
const Alert = require("../models/Alert");

const detectLeakage = async (req, res) => {
  try {
    const sensorIds = ["Sensor1", "Sensor2", "Sensor3"];

    const threshold = 1;
    const offlineTimeout = 35;
    const currentTime = Date.now();

    // 1. Get latest readings from all sensors
    const latestReadings = await Promise.all(
      sensorIds.map(async (sensorId) => {
        return await Reading.findOne({ sensorId })
          .sort({ timestamp: -1 });
      })
    );

    // 2. Check sensor online/offline status
    const sensorData = latestReadings.map((reading, index) => {
      if (!reading) {
        return {
          sensorId: sensorIds[index],
          status: "Offline",
          flowRate: null,
        };
      }

      const age =
        (currentTime - new Date(reading.timestamp).getTime()) / 1000;

      return {
        sensorId: sensorIds[index],
        status: age <= offlineTimeout ? "Online" : "Offline",
        flowRate: reading.flowRate,
      };
    });

    // 3. Compare adjacent sensors
    const sections = [];

    for (let i = 0; i < sensorData.length - 1; i++) {
      const firstSensor = sensorData[i];
      const secondSensor = sensorData[i + 1];

      const sectionName =
        `${firstSensor.sensorId} - ${secondSensor.sensorId}`;

      if (
        firstSensor.status === "Offline" ||
        secondSensor.status === "Offline"
      ) {
        sections.push({
          section: sectionName,
          status: "Cannot Determine",
          difference: null,
        });

        continue;
      }

      const difference = Math.abs(
        firstSensor.flowRate - secondSensor.flowRate
      );

      const roundedDifference = Number(difference.toFixed(2));

      const isLeakage = difference > threshold;

      sections.push({
        section: sectionName,
        difference: roundedDifference,
        status: isLeakage ? "Suspected Leakage" : "Normal",
      });

      // 4. Automatically create an alert when leakage is detected
      if (isLeakage) {
        const existingAlert = await Alert.findOne({
          section: sectionName,
          status: { $in: ["Active", "Acknowledged"] },
        });

        // Prevent duplicate unresolved alerts
        if (!existingAlert) {
          await Alert.create({
            section: sectionName,
            message: `Possible leakage detected between ${firstSensor.sensorId} and ${secondSensor.sensorId}`,
            difference: roundedDifference,
            severity: "Medium",
            status: "Active",
          });

          console.log(`New leakage alert created: ${sectionName}`);
        }
      }

      // 5. Automatically resolve an alert when flow returns to normal
      else {
        const resolvedAlert = await Alert.findOneAndUpdate(
          {
            section: sectionName,
            status: { $in: ["Active", "Acknowledged"] },
          },
          {
            status: "Resolved",
            resolvedAt: new Date(),
          },
          {
            new: true,
          }
        );

        if (resolvedAlert) {
          console.log(`Leakage alert resolved: ${sectionName}`);
        }
      }
    }

    // 6. Overall leakage status
    const leakDetected = sections.some(
      (section) => section.status === "Suspected Leakage"
    );

    res.status(200).json({
      success: true,
      leakDetected,
      sections,
    });

  } catch (error) {
    console.error("Leakage detection error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { detectLeakage };
