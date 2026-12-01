function AlertPanel({ leakageSections = [] }) {
  const hasLeak = leakageSections.length > 0;

  return (
    <div
      className="
        bg-slate-900 border border-slate-800 rounded-xl
        p-4 sm:p-6 mt-8
        transition-all duration-300
        hover:border-cyan-500/40
        hover:shadow-xl hover:shadow-cyan-500/5
      "
    >

      {/* Heading */}
      <h2 className="text-white text-lg sm:text-xl font-semibold mb-5">
        System Alerts
      </h2>

      {/* Alert Messages */}
      {hasLeak ? (
        <div className="space-y-3">

          {leakageSections.map((section) => (
            <div
              key={section}
              className="
                flex items-start gap-3
                bg-red-500/10 border border-red-500/30
                rounded-lg p-3 sm:p-4
                transition-all duration-300
                hover:bg-red-500/15
              "
            >
              <span className="text-red-400 text-lg flex-shrink-0">
                ⚠
              </span>

              <p className="text-red-400 text-sm sm:text-base break-words">
                Possible Leakage Detected - Section {section}
              </p>
            </div>
          ))}

        </div>
      ) : (
        <div
          className="
            flex items-center gap-3
            bg-green-500/10 border border-green-500/20
            rounded-lg p-3 sm:p-4
          "
        >
          <span className="text-green-400 text-lg flex-shrink-0">
            ✓
          </span>

          <p className="text-green-400 text-sm sm:text-base">
            All Pipeline Sections Normal
          </p>
        </div>
      )}

    </div>
  );
}

export default AlertPanel;