import { useState, useEffect, useRef } from "react";
import API from "./services/api";

import {
  Droplets,
  ShieldCheck,
  Wifi,
  Activity,
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import LiveMonitoring from "./pages/LiveMonitoring";
import Analytics from "./pages/Analytics";
import Alerts from "./pages/Alerts";
import Settings from "./pages/Settings";

import StatCard from "./components/StatCard";
import FlowChart from "./components/FlowChart";
import AlertPanel from "./components/AlertPanel";
import SensorOverview from "./components/SensorOverview";
import SensorHealth from "./components/SensorHealth";
import NotificationPanel from "./components/NotificationPanel";

function App() {
  // Live sensor data received from backend (3 physical sensors)
  const [liveSensors, setLiveSensors] = useState([]);
  const [liveOfflineSensors, setLiveOfflineSensors] = useState([0, 1, 2]);

  // ESP32 connection status and last heartbeat
  const [esp32Status, setEsp32Status] = useState("Unknown");
  const [esp32LastHeartbeat, setEsp32LastHeartbeat] = useState(null);

  // Remember previous ESP32 status
  const previousEsp32Status = useRef(null);

  // Store previous sensor statuses to detect changes
  const previousSensorStatuses = useRef(null);

  // Dashboard values based only on backend sensor readings
  const dashboardSensors = [0, 1, 2].map(
    (index) => liveSensors[index]?.flow ?? 0
  );

  const dashboardOfflineSensors = liveOfflineSensors;

  // Navigation
  const [activePage, setActivePage] = useState("Dashboard");

  // Consumption data received from backend
  const [dailyConsumption, setDailyConsumption] = useState(0);
  const [weeklyConsumption, setWeeklyConsumption] = useState([]);

  // Dashboard states
  const [flowHistory, setFlowHistory] = useState([]);
  const [showSensorOverview, setShowSensorOverview] = useState(false);

  // Settings
  const [threshold, setThreshold] = useState(1);
  const [consumptionThreshold, setConsumptionThreshold] = useState(150);

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Add notification
  const addNotification = (message, type = "info") => {
    setNotifications((previous) => [
      {
        id: Date.now() + Math.random(),
        message,
        type,
        time: new Date().toLocaleTimeString(),
        read: false,
      },
      ...previous,
    ]);
  };

  // Fetch real sensor data from backend
  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        const [readingsResponse, statusResponse, leakageResponse] =
          await Promise.all([
            API.get("/sensors/latest"),
            API.get("/sensors/status"),
            API.get("/leakage/detect"),
          ]);

        const readings = readingsResponse.data.data;
        const statuses = statusResponse.data.data;

        const updatedSensors = ["Sensor1", "Sensor2", "Sensor3"].map(
          (sensorId, index) => {
            const reading = readings.find(
              (item) => item.sensorId === sensorId
            );

            const sensorStatus = statuses.find(
              (item) => item.sensorId === sensorId
            );

            return {
              id: index + 1,
              name: `Sensor ${index + 1}`,
              flow: reading ? reading.flowRate : 0,
              status: sensorStatus?.status ?? "Offline",
              lastSeen: sensorStatus?.lastSeen ?? null,
            };
          }
        );

        const offlineIndexes = updatedSensors
          .map((sensor, index) =>
            sensor.status === "Offline" ? index : null
          )
          .filter((index) => index !== null);

        // Detect sensor connection status changes
        const currentStatuses = updatedSensors.map(
          (sensor) => sensor.status
        );

        if (previousSensorStatuses.current !== null) {
          const newNotifications = [];

          updatedSensors.forEach((sensor, index) => {
            const previousStatus = previousSensorStatuses.current[index];
            const currentStatus = currentStatuses[index];

            if (previousStatus !== currentStatus) {
              if (currentStatus === "Offline") {
                newNotifications.push({
                  id: Date.now() + Math.random(),
                  message: `${sensor.name} is offline!`,
                  type: "error",
                  time: new Date().toLocaleTimeString(),
                  read: false,
                });
              }

              if (
                previousStatus === "Offline" &&
                currentStatus === "Online"
              ) {
                newNotifications.push({
                  id: Date.now() + Math.random(),
                  message: `${sensor.name} is back online!`,
                  type: "success",
                  time: new Date().toLocaleTimeString(),
                  read: false,
                });
              }
            }
          });

          if (newNotifications.length > 0) {
            setNotifications((previous) => [
              ...newNotifications,
              ...previous,
            ]);
          }
        }

        // Save current statuses for next comparison
        previousSensorStatuses.current = currentStatuses;

        setLiveSensors(updatedSensors);
        setLiveOfflineSensors(offlineIndexes);

        console.log("Real Sensors:", updatedSensors);
        console.log("Leakage Detection:", leakageResponse.data);
      } catch (error) {
        console.error("Failed to fetch sensor data:", error.message);
      }
    };

    fetchSensorData();

    const interval = setInterval(fetchSensorData, 5000);

    return () => clearInterval(interval);
  }, []);

  // Fetch ESP32 status and detect connection changes
  useEffect(() => {
    const fetchESP32Status = async () => {
      try {
        const response = await API.get("/device/status");

        const currentStatus = response.data.status;

        setEsp32Status(currentStatus);
        setEsp32LastHeartbeat(response.data.lastHeartbeat ?? null);

        // Do not notify on the first status check
        if (previousEsp32Status.current !== null) {
          if (previousEsp32Status.current !== currentStatus) {
            if (currentStatus === "Offline") {
              addNotification("ESP32 disconnected!", "error");
            }

            if (currentStatus === "Online") {
              addNotification("ESP32 is back online!", "success");
            }
          }
        }

        previousEsp32Status.current = currentStatus;
      } catch (error) {
        console.error(
          "Failed to fetch ESP32 status:",
          error.message
        );

        setEsp32Status("Connection Error");
      }
    };

    fetchESP32Status();

    const interval = setInterval(fetchESP32Status, 5000);

    return () => clearInterval(interval);
  }, []);

  // Fetch daily and weekly consumption from backend
  useEffect(() => {
    const fetchConsumption = async () => {
      try {
        const response = await API.get("/sensors/consumption");

        const consumption = response.data.data;

        setDailyConsumption(consumption.today ?? 0);
        setWeeklyConsumption(consumption.weekly ?? []);
      } catch (error) {
        console.error(
          "Failed to fetch consumption:",
          error.message
        );
      }
    };

    fetchConsumption();

    const interval = setInterval(fetchConsumption, 5000);

    return () => clearInterval(interval);
  }, []);

  // There are 3 physical sensors in this system
  const onlineSensors = 3 - dashboardOfflineSensors.length;
  const disconnectedSensors = dashboardOfflineSensors.length;

  // Leakage detection
  const leakageSections = [];

  for (let i = 0; i < dashboardSensors.length - 1; i++) {
    if (
      dashboardOfflineSensors.includes(i) ||
      dashboardOfflineSensors.includes(i + 1)
    ) {
      continue;
    }

    const difference = Math.abs(
      dashboardSensors[i] - dashboardSensors[i + 1]
    );

    if (difference > threshold) {
      leakageSections.push(i + 1);
    }
  }

  const isLeakDetected = leakageSections.length > 0;

  // Relay and valve safety logic (currently simulated)
  const sensorFault = dashboardOfflineSensors.length > 0;

  const safetyShutdown = sensorFault || isLeakDetected;

  const relayStatus = safetyShutdown ? "ON" : "OFF";

  const valveStatus = safetyShutdown ? "Closed" : "Open";

  // Daily consumption alert
  const highConsumption = dailyConsumption > consumptionThreshold;

  // Inlet flow controls consumption
  const totalFlow = dashboardOfflineSensors.includes(0)
    ? 0
    : dashboardSensors[0] ?? 0;

  // Average online flow
  const onlineReadings = dashboardSensors.filter(
    (_, index) => !dashboardOfflineSensors.includes(index)
  );

  const averageFlow =
    onlineReadings.length > 0
      ? onlineReadings.reduce((total, value) => total + value, 0) /
        onlineReadings.length
      : 0;

  // Chart history
  useEffect(() => {
    const interval = setInterval(() => {
      const currentTime = new Date().toLocaleTimeString();

      setFlowHistory((previous) => [
        ...previous.slice(-9),
        {
          time: currentTime,
          flow: averageFlow,
        },
      ]);
    }, 2000);

    return () => clearInterval(interval);
  }, [averageFlow]);

  // Mark notifications as read
  const markAllRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({
        ...item,
        read: true,
      }))
    );
  };

  // Clear notifications
  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Main Content */}
      <main className="flex-1 min-w-0 w-full pt-16 px-4 pb-4 sm:p-6 lg:p-8 md:pt-6">
        {activePage === "Dashboard" ? (
          <>
            {/* Dashboard Heading */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 pl-14 md:pl-0">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  Water Leakage Monitoring System
                </h1>

                <p className="text-slate-400 mt-2">
                  Monitor your water system in real time.
                </p>
              </div>

              <NotificationPanel
                notifications={notifications}
                markAllRead={markAllRead}
                clearNotifications={clearNotifications}
                isOpen={isNotificationOpen}
                setIsOpen={setIsNotificationOpen}
              />
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              <StatCard
                title="Daily Consumption"
                value={dailyConsumption.toFixed(2)}
                unit="Litres"
                icon={Droplets}
                status={
                  highConsumption
                    ? "High Consumption"
                    : "Today's usage"
                }
                alert={highConsumption}
              />

              <div
                onClick={() =>
                  setShowSensorOverview(!showSensorOverview)
                }
                className="cursor-pointer"
              >
                <StatCard
                  title="Flow Sensors"
                  value={onlineSensors}
                  unit="/ 3 Sensors Online"
                  icon={Droplets}
                  status={
                    disconnectedSensors > 0
                      ? `${disconnectedSensors} Sensor(s) Disconnected`
                      : "All Sensors Normal"
                  }
                  alert={disconnectedSensors > 0}
                />
              </div>

              <StatCard
                title="Leakage Status"
                value={isLeakDetected ? "Leak Warning" : "Normal"}
                unit=""
                icon={ShieldCheck}
                status={
                  isLeakDetected
                    ? `Possible leakage in ${leakageSections
                        .map((s) => `Section ${s}`)
                        .join(", ")}`
                    : "No abnormal flow detected"
                }
                alert={isLeakDetected}
              />

              <StatCard
                title="ESP32 Status"
                value={esp32Status}
                unit=""
                icon={Wifi}
                status={
                  esp32Status === "Online"
                    ? "Heartbeat received"
                    : esp32Status === "Offline"
                    ? "No heartbeat received"
                    : "Backend connection unavailable"
                }
                alert={esp32Status !== "Online"}
              />

              <StatCard
                title="Relay Status"
                value={relayStatus}
                unit=""
                icon={Activity}
                status={
                  safetyShutdown
                    ? "Safety shutdown activated"
                    : "Normal operation"
                }
                alert={safetyShutdown}
              />

              <StatCard
                title="Solenoid Valve"
                value={valveStatus}
                unit=""
                icon={Activity}
                status={
                  safetyShutdown
                    ? "Closed for safety"
                    : "Normal operation"
                }
                alert={safetyShutdown}
              />
            </div>

            {/* Sensor Overview */}
            {showSensorOverview && (
              <SensorOverview
                sensors={dashboardSensors}
                leakageSections={leakageSections}
              />
            )}

            {/* Sensor Health */}
            <SensorHealth
              sensors={dashboardSensors.map((flow, index) => ({
                id: index + 1,
                name: `Sensor ${index + 1}`,
                flow,
                status: dashboardOfflineSensors.includes(index)
                  ? "Offline"
                  : "Online",
              }))}
              offlineSensors={dashboardOfflineSensors}
            />

            {/* System Alerts */}
            <div className="mt-8">
              <AlertPanel leakageSections={leakageSections} />
            </div>

            {/* Flow Chart */}
            <div className="mt-8">
              <FlowChart data={flowHistory} />
            </div>
          </>
        ) : activePage === "Live Monitoring" ? (
          <LiveMonitoring
            sensors={liveSensors}
            offlineSensors={liveOfflineSensors}
          />
        ) : activePage === "Analytics" ? (
          <Analytics
            sensors={liveSensors}
            valveStatus={valveStatus}
            weeklyConsumption={weeklyConsumption}
          />
        ) : activePage === "Alerts" ? (
          <Alerts
            sensors={dashboardSensors.map((flow, index) => ({
              id: index + 1,
              name: `Sensor ${index + 1}`,
              flow,
              status: dashboardOfflineSensors.includes(index)
                ? "Offline"
                : "Online",
            }))}
            highConsumption={highConsumption}
            threshold={threshold}
            offlineSensors={dashboardOfflineSensors}
          />
        ) : activePage === "Settings" ? (
          <Settings
            leakageThreshold={threshold}
            setLeakageThreshold={setThreshold}
            consumptionThreshold={consumptionThreshold}
            setConsumptionThreshold={setConsumptionThreshold}
            esp32Status={esp32Status}
            esp32LastHeartbeat={esp32LastHeartbeat}
          />
        ) : null}
      </main>
    </div>
  );
}

export default App;