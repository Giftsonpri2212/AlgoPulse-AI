import { useState } from "react";
import { FiBell, FiSearch, FiSun, FiMoon } from "react-icons/fi";

export default function TopBar() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark",
  );

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  return (
    <header
      className="fixed top-0 left-0 md:left-64 right-0 h-16 z-30 flex items-center justify-between px-4 md:px-6 backdrop-blur-md transition-colors duration-200"
      style={{
        background: "var(--bg-topbar)",
        borderBottom: "1px solid var(--border-light)",
      }}
    >
      {/* Search */}
      <div
        className="hidden md:flex items-center gap-2 rounded-xl px-3.5 py-2 w-72 transition focus-within:border-[#6366f1]/40"
        style={{
          background: "var(--bg-input)",
          border: "1px solid var(--border)",
        }}
      >
        <FiSearch
          style={{ color: "var(--text-muted)" }}
          className="flex-shrink-0"
          size={15}
        />
        <input
          placeholder="Search users..."
          className="bg-transparent text-sm outline-none w-full"
          style={{ color: "var(--text-primary)" }}
        />
      </div>

      {/* Mobile logo */}
      <div
        className="md:hidden font-bold flex items-center gap-2"
        style={{ color: "var(--text-primary)" }}
      >
        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-xs font-bold text-white">
          AP
        </div>
        AlgoPulse <span className="text-[#6366f1] ml-1">AI</span>
      </div>

      <div className="flex items-center gap-1">
        {/* Notification bell */}
        <button
          className="relative p-2.5 rounded-xl transition"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "var(--bg-input)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
        >
          <FiBell size={18} />
          <span
            className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#6366f1]"
            style={{ border: "2px solid var(--bg-topbar)" }}
          />
        </button>

        {/* Theme toggle — pill switch */}
        <button
          onClick={toggleTheme}
          title={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          className="relative flex items-center w-14 h-7 rounded-full transition-colors duration-300 mx-1 flex-shrink-0"
          style={{
            background: theme === "dark" ? "#1e293b" : "#e2e8f0",
            border: "1px solid var(--border)",
          }}
        >
          {/* track icons */}
          <FiMoon
            size={11}
            className="absolute left-1.5 transition-opacity duration-200"
            style={{ color: "#818cf8", opacity: theme === "dark" ? 1 : 0 }}
          />
          <FiSun
            size={11}
            className="absolute right-1.5 transition-opacity duration-200"
            style={{ color: "#f59e0b", opacity: theme === "light" ? 1 : 0 }}
          />
          {/* thumb */}
          <span
            className="absolute top-0.5 h-5 w-5 rounded-full shadow-sm flex items-center justify-center transition-all duration-300"
            style={{
              left: theme === "dark" ? "2px" : "calc(100% - 22px)",
              background: theme === "dark" ? "#6366f1" : "#fbbf24",
            }}
          >
            {theme === "dark" ? (
              <FiMoon size={10} className="text-white" />
            ) : (
              <FiSun size={10} className="text-white" />
            )}
          </span>
        </button>

        {/* Divider */}
        <div
          className="h-6 w-px mx-1"
          style={{ background: "var(--border)" }}
        />

        {/* Avatar */}
        <div className="flex items-center gap-2.5 ml-1">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-sm font-bold text-white shadow-md">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
          <div className="hidden lg:block">
            <p
              className="text-sm font-medium leading-none"
              style={{ color: "var(--text-primary)" }}
            >
              {user.name || "User"}
            </p>
            <p
              className="text-xs mt-0.5"
              style={{ color: "var(--text-muted)" }}
            >
              {user.college || "CP Enthusiast"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
