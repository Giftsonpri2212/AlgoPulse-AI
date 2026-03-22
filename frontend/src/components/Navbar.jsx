import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiBarChart2,
  FiAward,
  FiTrendingUp,
  FiUser,
  FiSettings,
  FiZap,
  FiLogOut,
  FiBookOpen,
  FiMap,
  FiCpu,
} from "react-icons/fi";

const NAV_LINKS = [
  { path: "/dashboard", label: "Dashboard", Icon: FiHome },
  { path: "/analytics", label: "Analytics", Icon: FiBarChart2 },
  { path: "/recommendations", label: "Recommendations", Icon: FiBookOpen },
  { path: "/dsa-paths", label: "DSA Starter", Icon: FiMap },
  { path: "/leaderboard", label: "Leaderboard", Icon: FiTrendingUp },
  { path: "/contests", label: "Contest History", Icon: FiAward },
  { path: "/architecture", label: "Architecture", Icon: FiCpu },
  { path: "/profile", label: "My Profile", Icon: FiUser },
  { path: "/settings", label: "Settings", Icon: FiSettings },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const displayName = user.name || "User";
  const initial = displayName.charAt(0).toUpperCase();
  const subtitle = user.college || "CP Enthusiast";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex fixed left-0 top-0 h-screen w-64 z-40 flex-col transition-colors duration-200"
        style={{
          background: "var(--bg-sidebar)",
          borderRight: "1px solid var(--border-light)",
        }}
      >
        {/* Logo */}
        <div
          className="h-16 px-5 flex items-center"
          style={{ borderBottom: "1px solid var(--border-light)" }}
        >
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 no-underline group"
          >
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.4)] group-hover:shadow-[0_0_20px_rgba(99,102,241,0.6)] transition">
              <FiZap className="text-white" size={16} />
            </div>
            <span
              className="text-base font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              AlgoPulse <span className="text-[#6366f1]">AI</span>
            </span>
          </Link>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p
            className="text-[10px] uppercase tracking-widest px-3 py-2 mt-1 font-semibold"
            style={{ color: "var(--text-nav)" }}
          >
            Navigation
          </p>
          {NAV_LINKS.map(({ path, label, Icon }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl no-underline text-sm font-medium transition-all duration-150 ${
                  active
                    ? "bg-[#6366f1] text-white shadow-[0_4px_15px_rgba(99,102,241,0.3)]"
                    : "hover:bg-black/5 dark:hover:bg-white/5"
                }`}
                style={active ? {} : { color: "var(--text-muted)" }}
              >
                <Icon
                  size={17}
                  className={active ? "text-white" : "transition"}
                  style={active ? {} : { color: "var(--text-dim)" }}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User Footer */}
        <div
          className="p-3 space-y-1.5"
          style={{ borderTop: "1px solid var(--border-light)" }}
        >
          <div
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
            style={{
              background: "var(--bg-input)",
              border: "1px solid var(--border-light)",
            }}
          >
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-medium truncate"
                style={{ color: "var(--text-primary)" }}
              >
                {displayName}
              </p>
              <p
                className="text-xs truncate"
                style={{ color: "var(--text-dim)" }}
              >
                {subtitle}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:text-red-400 hover:bg-red-500/8 transition-all text-left"
            style={{ color: "var(--text-muted)" }}
          >
            <FiLogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
