import { useEffect, useState } from "react";

import {
  AlertTriangle,
  Droplets,
  Activity,
  ShieldAlert,
  CheckCircle,
  Clock,
} from "lucide-react";

function Alerts({
  sensors = [],
  highConsumption,
  threshold,
  offlineSensors = [],
}) {
  // Load previous alerts from localStorage
  const [alertHistory, setAlertHistory] = useState(() => {
    try {
      const savedAlerts = localStorage.getItem("waterAlerts");
      return savedAlerts ? JSON.parse(savedAlerts) : [];
    } catch {
      return [];
    }
  });

  const [filter, setFilter] = useState("All");

  // Reusable hover style
  const cardHover =
    "transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl";

  // Save alert history
  useEffect(() => {
    localStorage.setItem(
      "waterAlerts",
      JSON.stringify(alertHistory)
    );
  }, [alertHistory]);

  // Stable sensor signature
  const sensorSignature = sensors
    .map((sensor) => sensor.flow)
    .join("|");

  // Detect current alerts
  const currentAlerts = [];

  // Section-wise leakage detection
  for (let i = 0; i < sensors.length - 1; i++) {
    if (
      offlineSensors.includes(i) ||
      offlineSensors.includes(i + 1)
    ) {
      continue;
    }

    const difference = Math.abs(
      sensors[i].flow - sensors[i + 1].flow
    );

    if (difference > threshold) {
      currentAlerts.push({
        id: `leak-section-${i + 1}`,
        type: "Leakage Detected",
        section: `Section ${i + 1}`,
        message: `Possible leakage between Sensor ${i + 1} and Sensor ${i + 2}.`,
        difference,
        severity: "Critical",
      });
    }
  }

  // High consumption alert
  if (highConsumption) {
    currentAlerts.push({
      id: "high-consumption",
      type: "High Water Consumption",
      message: "Water consumption exceeded the configured threshold.",
      severity: "Warning",
    });
  }

  // Sensor offline alerts
  offlineSensors.forEach((index) => {
    currentAlerts.push({
      id: `sensor-offline-${index + 1}`,
      type: "Sensor Offline",
      message: `Sensor ${index + 1} is disconnected. No readings are being received.`,
      severity: "Critical",
    });
  });

  // Invalid sensor readings
  sensors.forEach((sensor, index) => {
    if (offlineSensors.includes(index)) return;

    if (
      typeof sensor.flow !== "number" ||
      !Number.isFinite(sensor.flow) ||
      sensor.flow < 0
    ) {
      currentAlerts.push({
        id: `sensor-${sensor.id}`,
        type: "Sensor Reading Error",
        message: `${sensor.name} is reporting an invalid reading.`,
        severity: "Warning",
      });
    }
  });

  // Record and resolve alerts automatically
  useEffect(() => {
    setAlertHistory((previousAlerts) => {
      let updatedAlerts = [...previousAlerts];

      // Resolve alerts when their conditions disappear
      updatedAlerts = updatedAlerts.map((oldAlert) => {
        const stillDetected = currentAlerts.some(
          (alert) => alert.id === oldAlert.id
        );

        if (!stillDetected && oldAlert.status === "Active") {
          return {
            ...oldAlert,
            status: "Resolved",
            resolvedAt: new Date().toISOString(),
          };
        }

        return oldAlert;
      });

      // Add new alerts without creating duplicates
      currentAlerts.forEach((alert) => {
        const existingActive = updatedAlerts.some(
          (item) =>
            item.id === alert.id &&
            item.status === "Active"
        );

        if (!existingActive) {
          const previousEvent = updatedAlerts.find(
            (item) => item.id === alert.id
          );

          if (
            !previousEvent ||
            previousEvent.status === "Resolved"
          ) {
            updatedAlerts.push({
              ...alert,
              timestamp: new Date().toISOString(),
              status: "Active",
            });
          }
        }
      });

      return updatedAlerts;
    });
  }, [
    sensorSignature,
    highConsumption,
    threshold,
    offlineSensors.join(","),
  ]);

  // Manually resolve alert
  const resolveAlert = (id) => {
    if (id.startsWith("sensor-offline-")) {
      const sensorIndex = Number(id.split("-").pop()) - 1;

      if (offlineSensors.includes(sensorIndex)) {
        return;
      }
    }

    setAlertHistory((previousAlerts) =>
      previousAlerts.map((alert) =>
        alert.id === id && alert.status === "Active"
          ? {
              ...alert,
              status: "Resolved",
              resolvedAt: new Date().toISOString(),
            }
          : alert
      )
    );
  };

  // Filter alerts
  const filteredAlerts = alertHistory.filter((alert) => {
    if (filter === "Active") return alert.status === "Active";
    if (filter === "Resolved") return alert.status === "Resolved";
    return true;
  });

  // Summary counts
  const activeCount = alertHistory.filter(
    (alert) => alert.status === "Active"
  ).length;

  const leakageCount = alertHistory.filter(
    (alert) =>
      alert.type === "Leakage Detected" &&
      alert.status === "Active"
  ).length;

  const resolvedCount = alertHistory.filter(
    (alert) => alert.status === "Resolved"
  ).length;

  // Date formatting
  const formatDate = (timestamp) =>
    new Date(timestamp).toLocaleDateString("en-IN");

  const formatTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div className="min-h-screen bg-slate-950 p-4 sm:p-6 lg:p-8">

      {/* Heading */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Alert Management
        </h1>

        <p className="text-slate-400 mt-2 text-sm sm:text-base">
          Monitor leakage sections, sensor failures and previous system alerts.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 mb-8">

        {/* Active Alerts */}
        <div className={`bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 ${cardHover} hover:border-red-400/60 hover:shadow-red-500/10`}>
          <AlertTriangle className="text-red-400" size={28} />

          <p className="text-slate-400 mt-4">
            Active Alerts
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2">
            {activeCount}
          </h2>
        </div>

        {/* Active Leakage Alerts */}
        <div className={`bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 ${cardHover} hover:border-cyan-400/60 hover:shadow-cyan-500/10`}>
          <Droplets className="text-cyan-400" size={28} />

          <p className="text-slate-400 mt-4">
            Active Leakage Alerts
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2">
            {leakageCount}
          </h2>
        </div>

        {/* Resolved Alerts */}
        <div className={`bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 ${cardHover} hover:border-green-400/60 hover:shadow-green-500/10 sm:col-span-2 xl:col-span-1`}>
          <CheckCircle className="text-green-400" size={28} />

          <p className="text-slate-400 mt-4">
            Resolved Alerts
          </p>

          <h2 className="text-white text-2xl sm:text-3xl font-bold mt-2">
            {resolvedCount}
          </h2>
        </div>

      </div>

      {/* Alert Filters */}
      <div className="flex gap-2 sm:gap-3 mb-6 flex-wrap">
        {["All", "Active", "Resolved"].map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-4 sm:px-5 py-2 rounded-lg text-sm sm:text-base transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
              filter === item
                ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Alert History */}
      <div className={`bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 ${cardHover}`}>

        <h2 className="text-white text-lg sm:text-xl font-semibold mb-6">
          Alert History
        </h2>

        {filteredAlerts.length === 0 ? (
          <div className="text-center py-10 sm:py-12">
            <CheckCircle
              className="text-green-400 mx-auto mb-4"
              size={45}
            />

            <h3 className="text-white text-lg font-semibold">
              No Alerts Found
            </h3>

            <p className="text-slate-400 mt-2 text-sm">
              No alerts available in this category.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {[...filteredAlerts].reverse().map((alert, index) => {

              // Select appropriate icon
              const Icon =
                alert.type === "Leakage Detected"
                  ? Droplets
                  : alert.type === "Sensor Reading Error" ||
                    alert.type === "Sensor Offline"
                  ? ShieldAlert
                  : alert.type === "High Water Consumption"
                  ? Activity
                  : AlertTriangle;

              return (
                <div
                  key={`${alert.id}-${index}`}
                  className={`bg-slate-800 p-4 sm:p-5 rounded-lg border border-slate-700 ${cardHover} ${
                    alert.severity === "Critical"
                      ? "hover:border-red-400/60 hover:shadow-red-500/10"
                      : "hover:border-yellow-400/60 hover:shadow-yellow-500/10"
                  }`}
                >

                  {/* Responsive Alert Layout */}
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">

                    <div className="flex items-start gap-3 flex-1 min-w-0">

                      <Icon
                        className={`shrink-0 ${
                          alert.severity === "Critical"
                            ? "text-red-400"
                            : "text-yellow-400"
                        }`}
                        size={26}
                      />

                      <div className="flex-1 min-w-0">

                        <div className="flex justify-between items-start flex-wrap gap-2">
                          <h3 className="text-white font-semibold">
                            {alert.type}
                          </h3>

                          <span
                            className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${
                              alert.status === "Active"
                                ? "bg-red-500/20 text-red-400"
                                : "bg-green-500/20 text-green-400"
                            }`}
                          >
                            {alert.status}
                          </span>
                        </div>

                        <p className="text-slate-400 text-sm mt-2 break-words">
                          {alert.section && (
                            <>
                              <strong className="text-cyan-400">
                                {alert.section}
                              </strong>
                              {" - "}
                            </>
                          )}
                          {alert.message}
                        </p>

                        {alert.difference !== undefined && (
                          <p className="text-slate-300 text-sm mt-2">
                            Flow Difference:{" "}
                            {alert.difference.toFixed(2)} L/min
                          </p>
                        )}

                        <div className="flex items-center gap-3 sm:gap-5 mt-4 text-slate-400 text-xs flex-wrap">
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {formatDate(alert.timestamp)}
                          </span>

                          <span>
                            {formatTime(alert.timestamp)}
                          </span>
                        </div>

                        {alert.status === "Resolved" &&
                          alert.resolvedAt && (
                            <p className="text-green-400 text-xs mt-3">
                              Resolved on:{" "}
                              {formatDate(alert.resolvedAt)} at{" "}
                              {formatTime(alert.resolvedAt)}
                            </p>
                          )}

                      </div>
                    </div>

                    {/* Resolve Button */}
                    {alert.status === "Active" && (
                      <button
                        onClick={() => resolveAlert(alert.id)}
                        disabled={
                          alert.id.startsWith("sensor-offline-") &&
                          offlineSensors.includes(
                            Number(alert.id.split("-").pop()) - 1
                          )
                        }
                        className="self-end sm:self-auto w-full sm:w-auto bg-green-600 hover:bg-green-700 hover:shadow-lg hover:shadow-green-500/20 hover:-translate-y-0.5 active:scale-95 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:hover:translate-y-0 text-white px-4 py-2 rounded-lg text-sm transition-all duration-300"
                      >
                        Resolve
                      </button>
                    )}

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Alerts;