import {
  Droplets,
  Activity,
  Wifi,
} from "lucide-react";

function Settings({
  leakageThreshold,
  setLeakageThreshold,
  consumptionThreshold,
  setConsumptionThreshold,
  esp32Status = "Unknown",
  esp32LastHeartbeat = null,
}) {

  const cardHover =
    "transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-cyan-400/50 hover:shadow-xl hover:shadow-cyan-500/10";

  const inputStyle =
    "bg-slate-800 border border-slate-700 rounded-lg p-3 text-white w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-400 transition-all duration-200";

  const statusStyle =
    esp32Status === "Online"
      ? "bg-green-500/20 text-green-400"
      : esp32Status === "Offline"
      ? "bg-red-500/20 text-red-400"
      : "bg-yellow-500/20 text-yellow-400";

  const formattedHeartbeat = esp32LastHeartbeat
    ? new Date(esp32LastHeartbeat).toLocaleString()
    : "No heartbeat received yet";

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

      {/* ESP32 System Status */}
      <div className={`group bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 ${cardHover}`}>

        <div className="flex items-center gap-3 mb-5">
          <Wifi
            className="text-cyan-400 shrink-0 transition-transform duration-300 group-hover:scale-110"
            size={28}
          />

          <h2 className="text-white text-lg sm:text-xl font-semibold">
            ESP32 System Status
          </h2>
        </div>

        <div className="space-y-5">

          {/* Device ID */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <span className="text-slate-300">
              Device ID
            </span>

            <span className="text-white font-medium">
              ESP32_01
            </span>
          </div>

          {/* Connection Status */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <span className="text-slate-300">
              Connection Status
            </span>

            <span className={`px-4 py-2 rounded-full text-sm w-fit ${statusStyle}`}>
              {esp32Status}
            </span>
          </div>

          {/* Last Heartbeat */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
            <span className="text-slate-300">
              Last Heartbeat
            </span>

            <span className="text-white text-sm sm:text-right break-words">
              {formattedHeartbeat}
            </span>
          </div>

          {/* Connection Method */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <span className="text-slate-300">
              Connection Method
            </span>

            <span className="text-cyan-400 text-sm">
              Backend Heartbeat
            </span>
          </div>

        </div>

        <p className="text-slate-400 text-xs sm:text-sm mt-5 leading-6">
          ESP32 connection status is monitored automatically
          through heartbeat messages received by the backend.
        </p>

      </div>

    </div>
  );
}

export default Settings;