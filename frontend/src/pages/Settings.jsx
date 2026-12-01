import {
  Droplets,
  Activity,
  Wifi,
  Gauge,
} from "lucide-react";

function Settings({
  leakageThreshold,
  setLeakageThreshold,
  consumptionThreshold,
  setConsumptionThreshold,
  isConnected,
  sensorCount = 3,
  updateSensorCount,
}) {

  // Common card hover effect
  const cardHover =
    "transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-cyan-400/50 hover:shadow-xl hover:shadow-cyan-500/10";

  // Common input styles
  const inputStyle =
    "bg-slate-800 border border-slate-700 rounded-lg p-3 text-white w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-400 transition-all duration-200";

  return (
    <div className="min-h-screen bg-slate-950 p-4 sm:p-6 lg:p-8">

      {/* Heading */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Settings
        </h1>

        <p className="text-slate-400 mt-2 text-sm sm:text-base">
          Configure your water monitoring system.
        </p>
      </div>

      {/* Leakage Settings */}
      <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mb-5 sm:mb-6 ${cardHover}`}>

        <div className="flex items-center gap-3 mb-5">

          <Droplets
            className="text-cyan-400 shrink-0 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <h2 className="text-white text-lg sm:text-xl font-semibold">
            Leakage Detection
          </h2>

        </div>

        <label className="text-slate-300 block mb-3 text-sm sm:text-base">
          Flow Difference Threshold (L/min)
        </label>

        <input
          type="number"
          min="0"
          step="0.1"
          value={leakageThreshold}
          onChange={(e) =>
            setLeakageThreshold(
              Math.max(0, Number(e.target.value))
            )
          }
          className={inputStyle}
        />

        <p className="text-slate-400 text-xs sm:text-sm mt-3 leading-6">
          A possible leakage alert is generated when the flow
          difference between adjacent sensors exceeds this value.
        </p>

      </div>

      {/* Consumption Settings */}
      <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mb-5 sm:mb-6 ${cardHover}`}>

        <div className="flex items-center gap-3 mb-5">

          <Activity
            className="text-green-400 shrink-0 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <h2 className="text-white text-lg sm:text-xl font-semibold">
            Consumption Settings
          </h2>

        </div>

        <label className="text-slate-300 block mb-3 text-sm sm:text-base">
          High Consumption Threshold (Litres)
        </label>

        <input
          type="number"
          min="0"
          value={consumptionThreshold}
          onChange={(e) =>
            setConsumptionThreshold(
              Math.max(0, Number(e.target.value))
            )
          }
          className={inputStyle}
        />

        <p className="text-slate-400 text-xs sm:text-sm mt-3 leading-6">
          An alert is generated when total consumption exceeds
          this value.
        </p>

      </div>

      {/* Sensor Configuration */}
      <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 mb-5 sm:mb-6 ${cardHover}`}>

        <div className="flex items-center gap-3 mb-5">

          <Gauge
            className="text-cyan-400 shrink-0 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <h2 className="text-white text-lg sm:text-xl font-semibold">
            Sensor Configuration
          </h2>

        </div>

        <label className="text-slate-300 block mb-3 text-sm sm:text-base">
          Number of Flow Sensors
        </label>

        <select
          value={sensorCount}
          onChange={(e) =>
            updateSensorCount(Number(e.target.value))
          }
          className={inputStyle}
        >
          {Array.from({ length: 19 }, (_, i) => i + 2).map((count) => (
            <option key={count} value={count}>
              {count} Sensors
            </option>
          ))}
        </select>

        <div className="mt-4 space-y-2">

          <p className="text-slate-400 text-sm">
            Currently configured:{" "}
            <span className="text-white font-semibold">
              {sensorCount} sensors
            </span>
          </p>

          <p className="text-cyan-400 text-sm">
            Leakage detection sections: {sensorCount - 1}
          </p>

          <p className="text-slate-500 text-xs leading-5">
            Each section represents the pipeline between two
            adjacent flow sensors.
          </p>

        </div>

      </div>

      {/* System Status */}
      <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 ${cardHover}`}>

        <div className="flex items-center gap-3 mb-5">

          <Wifi
            className="text-cyan-400 shrink-0 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <h2 className="text-white text-lg sm:text-xl font-semibold">
            System Status
          </h2>

        </div>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">

          <span className="text-slate-300 text-sm sm:text-base">
            ESP32 Connection
          </span>

          <span
            className={`px-4 py-2 rounded-full text-sm w-fit ${
              isConnected
                ? "bg-green-500/20 text-green-400"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {isConnected ? "Connected" : "Disconnected"}
          </span>

        </div>

        <p className="text-slate-400 text-xs sm:text-sm mt-4 leading-6">
          Connection status will be updated automatically when
          ESP32 integration is completed.
        </p>

      </div>

    </div>
  );
}

export default Settings;