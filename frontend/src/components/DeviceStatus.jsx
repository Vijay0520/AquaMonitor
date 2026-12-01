import { Wifi, WifiOff } from "lucide-react";

function DeviceStatus({ connected }) {
  return (
    <div
      className="
        bg-slate-900 border border-slate-800
        rounded-xl p-4 sm:p-6
        mt-6 sm:mt-8
        transition-all duration-300
        hover:border-cyan-400/40
        hover:shadow-lg hover:shadow-cyan-500/5
      "
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Connection Icon */}
        {connected ? (
          <Wifi
            size={28}
            className="text-green-400 shrink-0"
          />
        ) : (
          <WifiOff
            size={28}
            className="text-red-400 shrink-0"
          />
        )}

        {/* Connection Details */}
        <div className="min-w-0">
          <h2 className="text-white text-base sm:text-lg font-semibold">
            ESP32 Connection
          </h2>

          <p
            className={`text-sm mt-1 ${
              connected ? "text-green-400" : "text-red-400"
            }`}
          >
            {connected ? "Device Online" : "Device Offline"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default DeviceStatus;