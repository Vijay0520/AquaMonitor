import { useState, useEffect } from "react";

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
  // Sensor states
  const [sensorCount, setSensorCount] = useState(3);
  const [sensors, setSensors] = useState([5, 5, 5]);
  const [offlineSensors, setOfflineSensors] = useState([]);

  // Navigation
  const [activePage, setActivePage] = useState("Dashboard");

  // System states
  const [isConnected, setIsConnected] = useState(true);
  const [totalConsumption, setTotalConsumption] = useState(125);

  // Dashboard states
  const [flowHistory, setFlowHistory] = useState([]);
  const [showSensorOverview, setShowSensorOverview] = useState(false);

  // Settings
  const [threshold, setThreshold] = useState(1);
  const [consumptionThreshold, setConsumptionThreshold] = useState(150);

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Online sensor count
  const onlineSensors = sensors.filter(
    (_, index) => !offlineSensors.includes(index)
  ).length;

  const disconnectedSensors = sensors.length - onlineSensors;

  // Leakage detection
  const leakageSections = [];

  for (let i = 0; i < sensors.length - 1; i++) {
    if (
      offlineSensors.includes(i) ||
      offlineSensors.includes(i + 1)
    ) {
      continue;
    }

    const difference = Math.abs(sensors[i] - sensors[i + 1]);

    if (difference > threshold) {
      leakageSections.push(i + 1);
    }
  }

  const isLeakDetected = leakageSections.length > 0;

  // Relay and valve simulation
  const relayStatus = isLeakDetected;
  const valveStatus = isLeakDetected ? "Closed" : "Open";

  // Consumption alert
  const highConsumption = totalConsumption > consumptionThreshold;

  // Inlet flow controls consumption
  const totalFlow = offlineSensors.includes(0)
    ? 0
    : sensors[0] ?? 0;

  // Average online flow
  const onlineReadings = sensors.filter(
    (_, index) => !offlineSensors.includes(index)
  );

  const averageFlow =
    onlineReadings.length > 0
      ? onlineReadings.reduce((total, value) => total + value, 0) /
        onlineReadings.length
      : 0;

  // Simulated consumption
  useEffect(() => {
    const interval = setInterval(() => {
      setTotalConsumption(
        (previous) => previous + totalFlow / 60
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [totalFlow]);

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

  // Change sensor reading
  const changeSensor = (index, value) => {
    setSensors((previous) =>
      previous.map((sensor, i) =>
        i === index ? Math.max(0, value) : sensor
      )
    );
  };

  // Update sensor count
  const updateSensorCount = (count) => {
    const newCount = Math.max(2, Math.min(20, Number(count)));

    setSensorCount(newCount);

    setSensors((previous) =>
      Array.from(
        { length: newCount },
        (_, index) => previous[index] ?? 5
      )
    );

    // Remove offline entries for sensors that no longer exist
    setOfflineSensors((previous) =>
      previous.filter((index) => index < newCount)
    );
  };

  // Notifications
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

  // Sensor connection
  const toggleSensorConnection = (index) => {
    const isCurrentlyOffline = offlineSensors.includes(index);
    const sensorName = `Sensor ${index + 1}`;

    if (isCurrentlyOffline) {
      setOfflineSensors((previous) =>
        previous.filter((item) => item !== index)
      );

      addNotification(`${sensorName} is back online!`, "info");
    } else {
      setOfflineSensors((previous) => [
        ...previous,
        index,
      ]);

      addNotification(`${sensorName} is disconnected!`, "error");
    }
  };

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
                title="Total Consumption"
                value={totalConsumption.toFixed(2)}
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
                  unit={`/ ${sensors.length} Sensors Online`}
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
                value={isConnected ? "Online" : "Offline"}
                unit=""
                icon={Wifi}
                status={
                  isConnected
                    ? "Wi-Fi connected"
                    : "Connection lost"
                }
                alert={!isConnected}
              />

              <StatCard
                title="Relay Status"
                value={relayStatus ? "ON" : "OFF"}
                unit=""
                icon={Activity}
                status="Simulated relay status"
                alert={relayStatus}
              />

              <StatCard
                title="Solenoid Valve"
                value={valveStatus}
                unit=""
                icon={Activity}
                status="Simulated valve status"
                alert={isLeakDetected}
              />

            </div>

            {/* Sensor Overview */}
            {showSensorOverview && (
              <SensorOverview
                sensors={sensors}
                leakageSections={leakageSections}
              />
            )}

            {/* Sensor Health */}
            <SensorHealth
              sensors={sensors.map((flow, index) => ({
                id: index + 1,
                name: `Sensor ${index + 1}`,
                flow,
              }))}
              offlineSensors={offlineSensors}
              toggleSensorConnection={toggleSensorConnection}
            />

            {/* System Alerts */}
            <div className="mt-8">
              <AlertPanel
                leakageSections={leakageSections}
              />
            </div>

            {/* Flow Chart */}
            <div className="mt-8">
              <FlowChart data={flowHistory} />
            </div>

            {/* Testing Controls */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 mt-8">

              <div className="mb-5">
                <h2 className="text-white text-lg font-semibold">
                  Sensor Testing Controls
                </h2>

                <p className="text-slate-400 text-sm mt-1">
                  Simulate flow changes during development.
                </p>
              </div>

              <div className="space-y-4">

                {sensors.map((flow, index) => (
                  <div
                    key={index}
                    className="flex flex-wrap items-center gap-3 sm:gap-4 bg-slate-800/50 p-3 rounded-lg"
                  >

                    <label className="text-slate-300 flex-1 min-w-24">
                      Sensor {index + 1}
                    </label>

                    <button
                      onClick={() =>
                        changeSensor(index, flow - 0.5)
                      }
                      disabled={offlineSensors.includes(index)}
                      className="bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-white px-4 py-2 rounded-lg transition"
                    >
                      -
                    </button>

                    <span className="text-white font-medium min-w-28 text-center">
                      {flow.toFixed(2)} L/min
                    </span>

                    <button
                      onClick={() =>
                        changeSensor(index, flow + 0.5)
                      }
                      disabled={offlineSensors.includes(index)}
                      className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white px-4 py-2 rounded-lg transition"
                    >
                      +
                    </button>

                  </div>
                ))}

              </div>

              {/* ESP32 Testing */}
              <div className="border-t border-slate-800 mt-6 pt-5">

                <div className="flex flex-wrap justify-between items-center gap-4">

                  <div>
                    <p className="text-white font-medium">
                      ESP32 Connection
                    </p>

                    <p className={`text-sm mt-1 ${
                      isConnected
                        ? "text-green-400"
                        : "text-red-400"
                    }`}>
                      {isConnected ? "Connected" : "Disconnected"}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setIsConnected((previous) => !previous)
                    }
                    className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2 rounded-lg transition"
                  >
                    Toggle ESP32 Status
                  </button>

                </div>

              </div>

            </div>

          </>

        ) : activePage === "Live Monitoring" ? (

          <LiveMonitoring
            sensors={sensors.map((flow, index) => ({
              id: index + 1,
              name: `Sensor ${index + 1}`,
              flow,
            }))}
            offlineSensors={offlineSensors}
          />

        ) : activePage === "Analytics" ? (

          <Analytics
            sensors={sensors.map((flow, index) => ({
              id: index + 1,
              name: `Sensor ${index + 1}`,
              flow,
            }))}
          />

        ) : activePage === "Alerts" ? (

          <Alerts
            sensors={sensors.map((flow, index) => ({
              id: index + 1,
              name: `Sensor ${index + 1}`,
              flow,
            }))}
            highConsumption={highConsumption}
            threshold={threshold}
            offlineSensors={offlineSensors}
          />

        ) : activePage === "Settings" ? (

          <Settings
            leakageThreshold={threshold}
            setLeakageThreshold={setThreshold}
            consumptionThreshold={consumptionThreshold}
            setConsumptionThreshold={setConsumptionThreshold}
            isConnected={isConnected}
            sensorCount={sensorCount}
            updateSensorCount={updateSensorCount}
          />

        ) : null}

      </main>
    </div>
  );
}

export default App;