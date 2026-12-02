const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const sensorRoutes = require("./routes/sensorRoutes");
const leakageRoutes = require("./routes/leakageRoutes");
const alertRoutes = require("./routes/alertRoutes");
const deviceRoutes = require("./routes/deviceRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/leakage", leakageRoutes);
app.use("/api/sensors", sensorRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/device", deviceRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("AquaMonitor Backend is Running!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`AquaMonitor server running on port ${PORT}`);
    });
};

startServer();