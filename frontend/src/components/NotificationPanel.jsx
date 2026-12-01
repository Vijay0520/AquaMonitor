import { Bell, X, CheckCheck, AlertTriangle, Info } from "lucide-react";

function NotificationPanel({
  notifications,
  clearNotifications,
  markAllRead,
  isOpen,
  setIsOpen,
}) {
  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  return (
    // Notification Bell Position
    <div className="fixed top-4 right-4 z-[60] md:static md:z-auto">

      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
      >
        <Bell size={22} />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div
          className="
            fixed right-3 top-16
            w-[calc(100vw-1.5rem)] max-w-sm
            sm:absolute sm:right-0 sm:top-12 sm:w-96
            bg-slate-900 border border-slate-700
            rounded-xl shadow-xl z-50
            flex flex-col
            max-h-[calc(100vh-5rem)]
          "
        >
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-slate-700 shrink-0">
            <h2 className="text-white font-semibold text-base sm:text-lg">
              Notifications
            </h2>

            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
              className="p-1 rounded-md hover:bg-slate-800 transition-colors"
            >
              <X size={18} className="text-slate-400" />
            </button>
          </div>

          {/* Notification Content */}
          <div className="p-4 overflow-y-auto min-h-0">
            {notifications.length === 0 ? (
              <p className="text-slate-400 text-sm py-4 text-center">
                No notifications available.
              </p>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="flex items-start gap-3 p-3 bg-slate-800 rounded-lg hover:bg-slate-750 transition-colors"
                  >
                    {notification.type === "error" ? (
                      <AlertTriangle
                        className="text-red-400 shrink-0"
                        size={20}
                      />
                    ) : (
                      <Info
                        className="text-cyan-400 shrink-0"
                        size={20}
                      />
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm break-words">
                        {notification.message}
                      </p>

                      <p className="text-slate-400 text-xs mt-1">
                        {notification.time}
                      </p>
                    </div>

                    {!notification.read && (
                      <span className="w-2 h-2 bg-cyan-400 rounded-full shrink-0 mt-1" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          {notifications.length > 0 && (
            <div className="flex flex-wrap justify-between items-center gap-3 p-4 border-t border-slate-700 shrink-0">
              <button
                onClick={markAllRead}
                className="text-cyan-400 hover:text-cyan-300 text-xs transition-colors"
              >
                <CheckCheck size={14} className="inline mr-1" />
                Mark all read
              </button>

              <button
                onClick={clearNotifications}
                className="text-red-400 hover:text-red-300 text-xs transition-colors"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationPanel;