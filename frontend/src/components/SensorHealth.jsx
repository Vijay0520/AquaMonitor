import {
  Wifi,
  WifiOff,
  AlertTriangle,
  Droplets,
} from "lucide-react";

function SensorHealth({
  sensors = [],
  offlineSensors = [],
  toggleSensorConnection,
}) {
  return (
    <div
      className="
        bg-slate-900 border border-slate-800
        rounded-xl p-4 sm:p-6 mt-6
        transition-all duration-300
        hover:border-cyan-500/30
      "
    >

      {/* Heading */}
      <div className="flex justify-between items-center gap-3 mb-6">

        <div>
          <h2 className="text-white text-base sm:text-lg font-semibold">
            Sensor Health Overview
          </h2>

          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Monitor individual sensor performance.
          </p>
        </div>

        <Droplets
          className="text-cyan-400 flex-shrink-0"
          size={26}
        />

      </div>

      {/* Sensor Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

        {sensors.map((sensor, index) => {
          const isOffline = offlineSensors.includes(index);

          const isInvalid =
            !isOffline &&
            (
              typeof sensor.flow !== "number" ||
              !Number.isFinite(sensor.flow) ||
              sensor.flow < 0
            );

          const status = isOffline
            ? "Offline"
            : isInvalid
            ? "Warning"
            : "Online";

          const Icon =
            status === "Online"
              ? Wifi
              : status === "Warning"
              ? AlertTriangle
              : WifiOff;

          const statusColor =
            status === "Online"
              ? "text-green-400"
              : status === "Warning"
              ? "text-yellow-400"
              : "text-red-400";

          const statusBg =
            status === "Online"
              ? "bg-green-500/10"
              : status === "Warning"
              ? "bg-yellow-500/10"
              : "bg-red-500/10";

          return (
            <div
              key={sensor.id ?? index}
              className={`
                bg-slate-800
                border border-slate-700
                rounded-xl p-4 sm:p-5
                min-w-0
                transition-all duration-300 ease-in-out
                hover:-translate-y-1
                hover:shadow-xl
                ${
                  isOffline
                    ? "hover:border-red-400/60 hover:shadow-red-500/10"
                    : "hover:border-cyan-400/60 hover:shadow-cyan-500/10"
                }
              `}
            >

              {/* Sensor Header */}
              <div className="flex justify-between items-center gap-3">

                <div className="min-w-0">

                  <p className="text-slate-400 text-xs">
                    SENSOR ID: {sensor.id ?? index + 1}
                  </p>

                  <h3 className="text-white font-semibold mt-1 break-words">
                    {sensor.name ?? `Sensor ${index + 1}`}
                  </h3>

                </div>

                <div
                  className={`
                    p-2 sm:p-3 rounded-lg flex-shrink-0
                    ${statusBg}
                    transition-transform duration-300
                    hover:scale-110
                  `}
                >
                  <Icon size={22} className={statusColor} />
                </div>

              </div>

              {/* Flow Reading */}
              <div className="mt-5">

                <p className="text-slate-400 text-xs sm:text-sm">
                  Current Flow Rate
                </p>

                <p className="text-2xl font-bold text-white mt-1 break-words">

                  {status === "Offline" || isInvalid
                    ? "--"
                    : sensor.flow.toFixed(2)}

                  <span className="text-xs sm:text-sm text-slate-400 ml-2">
                    L/min
                  </span>

                </p>

              </div>

              {/* Status */}
              <div className="mt-4 flex flex-wrap justify-between items-center gap-2">

                <span className="text-slate-400 text-xs sm:text-sm">
                  Connection Status
                </span>

                <span
                  className={`
                    px-3 py-1 rounded-full
                    text-xs font-semibold
                    ${statusBg} ${statusColor}
                  `}
                >
                  {status}
                </span>

              </div>

              {/* Connection Button */}
              <button
                onClick={() => toggleSensorConnection(index)}
                className={`
                  w-full mt-5 py-2.5 rounded-lg
                  text-sm font-medium text-white
                  transition-all duration-200
                  hover:scale-[1.02] active:scale-95
                  ${
                    isOffline
                      ? "bg-green-600 hover:bg-green-500"
                      : "bg-red-600 hover:bg-red-500"
                  }
                `}
              >
                {isOffline ? "Reconnect Sensor" : "Disconnect Sensor"}
              </button>

            </div>
          );
        })}

      </div>
    </div>
  );
}

export default SensorHealth;