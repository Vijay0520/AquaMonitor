import { useState } from "react";

import {
  Droplets,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

function SensorOverview({ sensors = [], leakageSections = [] }) {
  const [expanded, setExpanded] = useState(false);

  const hasLeak = leakageSections.length > 0;

  return (
    <div className="mt-6">

      {/* Main Flow Sensor Card */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="
          w-full bg-slate-900 border border-slate-800
          hover:border-cyan-500 rounded-2xl
          p-4 sm:p-6 text-left
          transition-all duration-300
          hover:-translate-y-1
          hover:shadow-xl hover:shadow-cyan-500/5
        "
      >
        <div className="flex justify-between items-center gap-3">

          <div className="min-w-0">

            {/* Sensor Heading */}
            <div className="flex items-center gap-3">

              <div className="bg-cyan-500/10 p-2 sm:p-3 rounded-xl flex-shrink-0">
                <Droplets className="text-cyan-400" size={26} />
              </div>

              <div className="min-w-0">
                <h2 className="text-white text-lg sm:text-xl font-semibold">
                  Flow Sensors
                </h2>

                <p className="text-slate-400 text-xs sm:text-sm mt-1">
                  {sensors.length} Sensors Monitoring
                </p>
              </div>

            </div>

            {/* Sensor Status */}
            <div className="mt-4 flex items-center gap-2">

              {hasLeak ? (
                <>
                  <AlertTriangle
                    className="text-red-400 flex-shrink-0"
                    size={18}
                  />

                  <span className="text-red-400 text-xs sm:text-sm font-medium">
                    Abnormal Flow Detected
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle
                    className="text-green-400 flex-shrink-0"
                    size={18}
                  />

                  <span className="text-green-400 text-xs sm:text-sm font-medium">
                    All Sections Normal
                  </span>
                </>
              )}

            </div>

          </div>

          {/* Expand Icon */}
          {expanded ? (
            <ChevronUp
              className="text-slate-400 flex-shrink-0"
              size={22}
            />
          ) : (
            <ChevronDown
              className="text-slate-400 flex-shrink-0"
              size={22}
            />
          )}

        </div>
      </button>

      {/* Expanded Sensor Details */}
      {expanded && (
        <div
          className="
            bg-slate-900 border border-slate-800
            rounded-2xl p-4 sm:p-6 mt-3
            transition-all duration-300
          "
        >

          <h3 className="text-white font-semibold mb-4 text-base sm:text-lg">
            Individual Sensor Readings
          </h3>

          <div className="space-y-3">

            {sensors.map((flow, index) => (
              <div
                key={index}
                className="
                  flex flex-wrap justify-between items-center gap-2
                  bg-slate-800/60 rounded-lg
                  p-3 sm:p-4
                  transition-all duration-300
                  hover:bg-slate-800
                  hover:border hover:border-cyan-500/30
                "
              >

                <span className="text-slate-300 text-sm sm:text-base">
                  Sensor {index + 1}
                </span>

                <span className="text-cyan-400 font-semibold text-sm sm:text-base">
                  {Number(flow).toFixed(2)} L/min
                </span>

              </div>
            ))}

          </div>
        </div>
      )}

      {/* Abnormal Section Alerts */}
      {hasLeak && (
        <div className="mt-3 space-y-3">

          {leakageSections.map((section) => (
            <div
              key={section}
              className="
                bg-red-500/10 border border-red-500/30
                rounded-xl p-3 sm:p-4
                transition-all duration-300
                hover:bg-red-500/15
                hover:border-red-500/50
              "
            >

              <p className="text-red-400 font-semibold text-sm sm:text-base break-words">

                <AlertTriangle
                  className="inline mr-2"
                  size={18}
                />

                Possible Leakage - Section {section}

              </p>

              <p className="text-slate-300 text-xs sm:text-sm mt-2">
                Between Sensor {section} and Sensor {section + 1}
              </p>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default SensorOverview;