import { useState, useEffect } from "react";
import API from "../services/api";

import {
  Droplets,
  Activity,
  AlertTriangle,
  CheckCircle,
  Wifi,
  WifiOff,
  Gauge,
} from "lucide-react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function LiveMonitoring({
  sensors = [],
  offlineSensors = [],
}) {
  const [flowData, setFlowData] = useState([]);
  const [backendSensors, setBackendSensors] = useState([]);
const [backendLeakage, setBackendLeakage] = useState([]);
const [backendConnected, setBackendConnected] = useState(false);

useEffect(() => {
  const fetchMonitoringData = async () => {
    try {
      const [readingsResponse, statusResponse, leakageResponse] =
        await Promise.all([
          API.get("/sensors/latest"),
          API.get("/sensors/status"),
          API.get("/leakage/detect"),
        ]);

      console.log("Latest Readings:", readingsResponse.data);
      console.log("Sensor Status:", statusResponse.data);
      console.log("Leakage Data:", leakageResponse.data);

      setBackendConnected(true);

    } catch (error) {
      console.error("Backend API Error:", error.message);
      setBackendConnected(false);
    }
  };

  fetchMonitoringData();

  const interval = setInterval(fetchMonitoringData, 5000);

  return () => clearInterval(interval);
}, []);

  const isSensorOnline = (sensor, index) =>
    !offlineSensors.includes(index) &&
    typeof sensor.flow === "number" &&
    Number.isFinite(sensor.flow) &&
    sensor.flow >= 0;

  const activeSensors = sensors.filter(isSensorOnline).length;

  const onlineReadings = sensors.filter(isSensorOnline);

  const averageFlow =
    onlineReadings.length > 0
      ? onlineReadings.reduce(
          (sum, sensor) => sum + sensor.flow,
          0
        ) / onlineReadings.length
      : 0;

  // Graph history
  useEffect(() => {
    const newReading = {
      time: new Date().toLocaleTimeString(),
    };

    sensors.forEach((sensor, index) => {
      newReading[`sensor${index + 1}`] =
        isSensorOnline(sensor, index)
          ? sensor.flow
          : null;
    });

    setFlowData((previousData) =>
      [...previousData, newReading].slice(-10)
    );
  }, [sensors, offlineSensors]);

  // Leakage detection
  const threshold = 1;
  const leakageSections = [];

  for (let i = 0; i < sensors.length - 1; i++) {
    if (
      !isSensorOnline(sensors[i], i) ||
      !isSensorOnline(sensors[i + 1], i + 1)
    ) {
      continue;
    }

    const difference = Math.abs(
      sensors[i].flow - sensors[i + 1].flow
    );

    if (difference > threshold) {
      leakageSections.push(i + 1);
    }
  }

  const isLeakDetected = leakageSections.length > 0;

  // Reusable hover style
  const cardHover =
    "transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-cyan-400/60 hover:shadow-xl hover:shadow-cyan-500/10";

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-950 min-h-screen">

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8">

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Live Monitoring
          </h1>

          <p className="text-slate-400 mt-2 text-sm sm:text-base">
            Monitor pipeline flow and sensor readings
          </p>
        </div>

        <div className="flex items-center gap-2 text-green-400 text-sm sm:text-base">
          <Wifi size={20} />
          <span>
            Dashboard Sensor Data
          </span>
        </div>

      </div>

      {/* Monitoring Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">

        {/* Average Flow Rate */}
        <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 min-h-40 sm:min-h-48 flex flex-col ${cardHover}`}>

          <Droplets
            className="text-cyan-400 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <p className="text-slate-400 mt-4 text-sm sm:text-base">
            Average Flow Rate
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2">
            {averageFlow.toFixed(2)}
            <span className="text-sm text-slate-400 ml-2">
              L/min
            </span>
          </h2>

        </div>

        {/* Active Sensors */}
        <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 min-h-40 sm:min-h-48 flex flex-col ${cardHover}`}>

          <Activity
            className="text-cyan-400 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <p className="text-slate-400 mt-4 text-sm sm:text-base">
            Active Sensors
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2">
            {activeSensors} / {sensors.length}
          </h2>

        </div>

        {/* Pipeline Status */}
        <div
          className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 min-h-40 sm:min-h-48 flex flex-col transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl ${
            isLeakDetected
              ? "hover:border-red-400/60 hover:shadow-red-500/10"
              : "hover:border-green-400/60 hover:shadow-green-500/10"
          }`}
        >

          {isLeakDetected ? (
            <AlertTriangle
              className="text-red-400 transition-transform duration-300 group-hover:scale-110"
              size={28}
            />
          ) : (
            <CheckCircle
              className="text-green-400 transition-transform duration-300 group-hover:scale-110"
              size={28}
            />
          )}

          <p className="text-slate-400 mt-4 text-sm sm:text-base">
            Pipeline Status
          </p>

          <h2
            className={`text-xl sm:text-2xl font-bold mt-2 ${
              isLeakDetected
                ? "text-red-400"
                : "text-green-400"
            }`}
          >
            {isLeakDetected ? "Abnormal Flow" : "Normal"}
          </h2>

        </div>

      </div>

      {/* Individual Sensor Readings */}
      <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 sm:mt-8 ${cardHover}`}>

        <h2 className="text-white text-lg sm:text-xl font-semibold mb-5 sm:mb-6">
          Individual Sensor Readings
        </h2>

        <div className="space-y-3 sm:space-y-4">

          {sensors.map((sensor, index) => {
            const online = isSensorOnline(sensor, index);

            return (
              <div
                key={sensor.id ?? index}
                className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-slate-800/60 border border-transparent hover:border-cyan-400/40 hover:bg-slate-800 rounded-lg p-4 sm:p-5 transition-all duration-300 hover:-translate-y-0.5"
              >

                <div className="flex items-center gap-3 min-w-0">

                  {online ? (
                    <Gauge className="text-cyan-400 shrink-0" size={24} />
                  ) : (
                    <WifiOff className="text-red-400 shrink-0" size={24} />
                  )}

                  <div className="min-w-0">
                    <h3 className="text-white font-medium break-words">
                      {sensor.name ?? `Sensor ${index + 1}`}
                    </h3>

                    <p
                      className={`text-sm ${
                        online ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {online ? "Online" : "Offline"}
                    </p>
                  </div>

                </div>

                <div className="text-left sm:text-right">

                  <h3 className="text-white font-bold text-lg sm:text-xl break-words">
                    {online
                      ? `${sensor.flow.toFixed(2)} L/min`
                      : "--"}
                  </h3>

                  <p className="text-slate-400 text-sm">
                    {online ? "Current Reading" : "No reading"}
                  </p>

                </div>

              </div>
            );
          })}

          {sensors.length === 0 && (
            <p className="text-slate-400 text-sm">
              No sensors configured.
            </p>
          )}

        </div>

      </div>

      {/* Live Flow Rate Graph */}
      <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 sm:mt-8 ${cardHover}`}>

        <h2 className="text-white text-lg sm:text-xl font-semibold mb-2">
          Live Flow Rate Graph
        </h2>

        <p className="text-slate-400 text-xs sm:text-sm mb-6">
          Flow rate comparison between all sensors
        </p>

        <div className="w-full h-[260px] sm:h-[320px]">

          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={flowData}
              margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#334155"
              />

              <XAxis
                dataKey="time"
                stroke="#94a3b8"
                tick={{ fontSize: 11 }}
                minTickGap={20}
              />

              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 11 }}
                width={55}
                label={{
                  value: "Flow Rate (L/min)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#94a3b8",
                  style: { fontSize: 11 },
                }}
              />

              <Tooltip />
              <Legend
                wrapperStyle={{ fontSize: "12px" }}
              />

              {sensors.map((sensor, index) => (
                <Line
                  key={sensor.id ?? index}
                  type="monotone"
                  dataKey={`sensor${index + 1}`}
                  name={sensor.name ?? `Sensor ${index + 1}`}
                  stroke={
                    ["#06b6d4", "#22c55e", "#f59e0b", "#a78bfa"][
                      index % 4
                    ]
                  }
                  strokeWidth={2}
                  connectNulls={false}
                />
              ))}

            </LineChart>
          </ResponsiveContainer>

        </div>

      </div>

      {/* Pipeline Section Monitoring */}
      <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 sm:mt-8 ${cardHover}`}>

        <h2 className="text-white text-lg sm:text-xl font-semibold mb-5">
          Pipeline Section Monitoring
        </h2>

        {isLeakDetected ? (

          leakageSections.map((section) => (
            <div
              key={section}
              className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-3 transition-all duration-300 hover:border-red-400 hover:bg-red-500/15 hover:translate-x-1"
            >

              <p className="text-red-400 font-semibold text-sm sm:text-base">
                Possible Leakage - Section {section}
              </p>

              <p className="text-slate-300 text-xs sm:text-sm mt-2">
                Between Sensor {section} and Sensor {section + 1}
              </p>

            </div>
          ))

        ) : (

          <p className="text-green-400 text-sm sm:text-base">
            No leakage detected in the monitored sections.
          </p>

        )}

      </div>

    </div>
  );
}

export default LiveMonitoring;