function StatCard({ title, value, unit, icon: Icon, status, alert }) {
  const cardColor = alert
    ? "border-red-500 bg-red-500/10"
    : "border-slate-800 bg-slate-900";

  const iconColor = alert
    ? "text-red-400 bg-red-500/10"
    : "text-cyan-400 bg-cyan-500/10";

  const statusColor = alert
    ? "text-red-400"
    : "text-green-400";

  return (
    <div
      className={`
        group min-w-0
        ${cardColor}
        border rounded-xl p-4 sm:p-6
        transition-all duration-300 ease-in-out
        hover:-translate-y-1
        hover:shadow-xl
        ${
          alert
            ? "hover:border-red-400 hover:shadow-red-500/10"
            : "hover:border-cyan-400/60 hover:shadow-cyan-500/10"
        }
      `}
    >
      <div className="flex justify-between items-center gap-3">
        {/* Card Information */}
        <div className="min-w-0 flex-1">
          <p className="text-slate-400 text-xs sm:text-sm break-words">
            {title}
          </p>

          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2 sm:mt-3 break-words">
            {value}
            {unit && (
              <span className="text-xs sm:text-sm text-slate-400 ml-2">
                {unit}
              </span>
            )}
          </h2>
        </div>

        {/* Icon */}
        <div
          className={`
            ${iconColor}
            p-2 sm:p-3 rounded-lg shrink-0
            transition-transform duration-300
            group-hover:scale-110
          `}
        >
          <Icon size={22} className="sm:hidden" />
          <Icon size={25} className="hidden sm:block" />
        </div>
      </div>

      {/* Status */}
      <p className={`${statusColor} text-xs sm:text-sm mt-4 sm:mt-5 break-words`}>
        {status}
      </p>
    </div>
  );
}

export default StatCard;