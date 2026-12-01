import {
  Droplets,
  TrendingUp,
  Activity,
  AlertTriangle,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

function Analytics({ sensors = [] }) {

  // Dashboard sensor calculations
  const totalFlow = sensors.length > 0 ? sensors[0].flow : 0;

  const averageFlow = sensors.length > 0
    ? sensors.reduce((sum, sensor) => sum + sensor.flow, 0) / sensors.length
    : 0;

  const activeSensors = sensors.length;

  // Demo weekly consumption data
  const weeklyData = [
    { day: "Mon", consumption: 120 },
    { day: "Tue", consumption: 145 },
    { day: "Wed", consumption: 110 },
    { day: "Thu", consumption: 160 },
    { day: "Fri", consumption: 135 },
    { day: "Sat", consumption: 180 },
    { day: "Sun", consumption: 150 },
  ];

  // Actual sensor readings from Dashboard
  const sensorData = sensors.map((sensor) => ({
    sensor: sensor.name,
    flow: sensor.flow,
  }));

  // Reusable hover style
  const cardHover =
    "transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-cyan-400/60 hover:shadow-xl hover:shadow-cyan-500/10";

  return (
    <div className="min-h-screen bg-slate-950 p-4 sm:p-6 lg:p-8">

      {/* Heading */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Analytics
        </h1>

        <p className="text-slate-400 mt-2 text-sm sm:text-base">
          Analyze water consumption and pipeline performance
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">

        {/* Current Inlet Flow */}
        <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 ${cardHover}`}>
          <Droplets
            className="text-cyan-400 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <p className="text-slate-400 mt-4 text-sm sm:text-base">
            Current Inlet Flow
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2 break-words">
            {totalFlow.toFixed(2)} L/min
          </h2>
        </div>

        {/* Estimated Hourly Consumption */}
        <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 ${cardHover}`}>
          <TrendingUp
            className="text-green-400 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <p className="text-slate-400 mt-4 text-sm sm:text-base">
            Estimated Hourly Consumption
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2 break-words">
            {(totalFlow * 60).toFixed(2)} L
          </h2>
        </div>

        {/* Active Sensors */}
        <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 ${cardHover}`}>
          <Activity
            className="text-blue-400 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <p className="text-slate-400 mt-4 text-sm sm:text-base">
            Active Sensors
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2">
            {activeSensors} / 3
          </h2>
        </div>

        {/* Leakage Events */}
        <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-yellow-400/60 hover:shadow-xl hover:shadow-yellow-500/10`}>
          <AlertTriangle
            className="text-yellow-400 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <p className="text-slate-400 mt-4 text-sm sm:text-base">
            Leakage Events
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2">
            2
          </h2>
        </div>

      </div>

      {/* Weekly Water Consumption Chart */}
      <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 sm:mt-8 ${cardHover}`}>

        <h2 className="text-white text-lg sm:text-xl font-semibold mb-2">
          Weekly Water Consumption
        </h2>

        <p className="text-slate-400 text-xs sm:text-sm mb-6">
          Daily water usage in litres (Demo Data)
        </p>

        <div className="w-full h-[260px] sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weeklyData}
              margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="day"
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
              />
              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
              />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: "12px" }} />

              <Bar
                dataKey="consumption"
                name="Water Consumption (L)"
                fill="#06b6d4"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Sensor Flow Comparison Chart */}
      <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 sm:mt-8 ${cardHover}`}>

        <h2 className="text-white text-lg sm:text-xl font-semibold mb-2">
          Sensor Flow Comparison
        </h2>

        <p className="text-slate-400 text-xs sm:text-sm mb-6">
          Compare the current flow rate of all sensors
        </p>

        <div className="w-full h-[250px] sm:h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={sensorData}
              margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="sensor"
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
              />
              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
              />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: "12px" }} />

              <Line
                type="monotone"
                dataKey="flow"
                name="Flow Rate (L/min)"
                stroke="#22c55e"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Analytics Information */}
      <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mt-6 sm:mt-8 ${cardHover}`}>

        <h2 className="text-white text-lg sm:text-xl font-semibold mb-3">
          Analytics Information
        </h2>

        <p className="text-slate-400 text-sm sm:text-base leading-7">
          This page provides an overview of water consumption,
          sensor performance and pipeline readings. Current sensor
          values are shared with the Dashboard. Weekly consumption
          currently uses demonstration data. Historical analytics
          will be connected to the backend later.
        </p>

      </div>

    </div>
  );
}

export default Analytics;