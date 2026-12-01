import { useState } from "react";

import {
  LayoutDashboard,
  Activity,
  BarChart3,
  Bell,
  Settings,
  Droplets,
  Menu,
  X
} from "lucide-react";

function Sidebar({ activePage, setActivePage }) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Live Monitoring", icon: Activity },
    { name: "Analytics", icon: BarChart3 },
    { name: "Alerts", icon: Bell },
    { name: "Settings", icon: Settings }
  ];

  const handleNavigation = (page) => {
    setActivePage(page);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg
        bg-slate-800 text-white hover:bg-slate-700 transition"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-black/60 z-40"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:sticky top-0 left-0 z-40
          w-64
          h-screen overflow-y-auto
          bg-slate-900 text-white p-5
          flex-shrink-0
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 mt-12 md:mt-6">
          <Droplets size={30} className="text-cyan-400 flex-shrink-0" />

          <h1 className="text-xl font-bold whitespace-nowrap">
            AquaMonitor
          </h1>
        </div>

        {/* Navigation */}
        <nav className="space-y-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.name)}
                className={`
                  flex items-center gap-3 p-3 rounded-lg w-full
                  transition-all duration-200
                  ${
                    isActive
                      ? "bg-cyan-600 text-white shadow-lg shadow-cyan-500/20"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }
                `}
              >
                <Icon size={20} />

                <span className="whitespace-nowrap">
                  {item.name}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;