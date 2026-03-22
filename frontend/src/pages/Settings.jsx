import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { platformApi, statsApi } from "../services/api";
import ConnectPlatformModal from "../components/ui/ConnectPlatformModal";
import PlatformLogo from "../components/ui/PlatformLogo";

const PLATFORMS = [
  {
    key: "leetcode",
    name: "LeetCode",
    platform: "lc",
    accent: "text-[#FFA116]",
  },
  {
    key: "codeforces",
    name: "Codeforces",
    platform: "cf",
    accent: "text-[#1F8DD6]",
  },
  {
    key: "codechef",
    name: "CodeChef",
    platform: "cc",
    accent: "text-[#5B4638]",
  },
];

export default function Settings() {
  const navigate = useNavigate();
  const [user] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "{}"),
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark",
  );
  const [linked, setLinked] = useState({});
  const [connectOpen, setConnectOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState("leetcode");
  const [connecting, setConnecting] = useState(false);
  const [unlinking, setUnlinking] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");

  useEffect(() => {
    platformApi
      .getMyPlatforms()
      .then((r) => setLinked(r?.data?.platforms || {}))
      .catch(() => setLinked({}));
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const openConnect = (key) => {
    setSelectedPlatform(key);
    setConnectOpen(true);
  };

  const handleConnect = async (username) => {
    try {
      setConnecting(true);
      await platformApi.linkPlatform({ platform: selectedPlatform, username });
      const r = await platformApi.getMyPlatforms();
      setLinked(r?.data?.platforms || {});
      setConnectOpen(false);
    } finally {
      setConnecting(false);
    }
  };

  const handleUnlink = async (key) => {
    try {
      setUnlinking(key);
      await platformApi.unlinkPlatform(key);
      setLinked((prev) => {
        const n = { ...prev };
        delete n[key];
        return n;
      });
    } finally {
      setUnlinking("");
    }
  };

  const handleSync = async () => {
    try {
      setSyncing(true);
      setSyncMsg("");
      const r = await statsApi.refresh();
      const synced = Object.entries(r?.data?.data || {})
        .filter(([k, v]) => v?.synced)
        .map(([k]) => k);
      setSyncMsg(
        synced.length
          ? `✓ Synced: ${synced.join(", ")}`
          : "Nothing to sync — link platforms first.",
      );
    } catch {
      setSyncMsg("Sync failed. Check backend connection.");
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncMsg(""), 5000);
    }
  };

  const linkedCount = PLATFORMS.filter((p) => linked[p.key]).length;

  return (
    <>
      <div className="p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-[#9ca3af] mt-1">
            Manage your account, platforms and preferences.
          </p>
        </div>

        {/* Account Info */}
        <section className="rounded-xl border border-white/10 bg-[#111827] shadow-lg p-5 space-y-4">
          <h2 className="font-semibold text-base flex items-center gap-2">
            👤 Account
          </h2>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-[#6366f1]/30 border border-[#6366f1]/40 flex items-center justify-center text-xl font-bold">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-[#e5e7eb]">{user.name || "—"}</p>
              <p className="text-sm text-[#9ca3af]">{user.email || "—"}</p>
              {user.college && (
                <p className="text-xs text-[#9ca3af] mt-0.5">{user.college}</p>
              )}
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 text-sm pt-1">
            <InfoBox label="Name" value={user.name || "—"} />
            <InfoBox label="Email" value={user.email || "—"} />
            <InfoBox label="College" value={user.college || "Not set"} />
          </div>
        </section>

        {/* Theme */}
        <section className="rounded-xl border border-white/10 bg-[#111827] shadow-lg p-5">
          <h2 className="font-semibold text-base mb-4 flex items-center gap-2">
            🎨 Appearance
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Color Theme</p>
              <p className="text-xs text-[#9ca3af] mt-0.5">
                Switch between dark and light mode
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${theme === "dark" ? "bg-[#6366f1]" : "bg-yellow-400"}`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${theme === "dark" ? "left-0.5" : "left-6"}`}
              />
            </button>
          </div>
          <p className="mt-3 text-xs text-[#9ca3af]">
            Currently:{" "}
            <span className="text-[#e5e7eb] font-medium">
              {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
            </span>
          </p>
        </section>

        {/* Platform Connections */}
        <section className="rounded-xl border border-white/10 bg-[#111827] shadow-lg p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-base flex items-center gap-2">
              🔗 Platform Connections
            </h2>
            <span className="text-xs text-[#9ca3af] bg-white/5 px-2.5 py-1 rounded-full">
              {linkedCount}/3 connected
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mb-5">
            <div
              className="h-full bg-[#6366f1] transition-all duration-700"
              style={{ width: `${(linkedCount / 3) * 100}%` }}
            />
          </div>
          <div className="space-y-3">
            {" "}
            {PLATFORMS.map((p) => (
              <div
                key={p.key}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <PlatformLogo platform={p.platform} size={22} />
                  <div>
                    <p className={`text-sm font-medium ${p.accent}`}>
                      {p.name}
                    </p>
                    {linked[p.key] && (
                      <p className="text-xs text-[#9ca3af]">@{linked[p.key]}</p>
                    )}
                  </div>
                </div>
                {linked[p.key] ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
                      ✓ Connected
                    </span>
                    <button
                      onClick={() => handleUnlink(p.key)}
                      disabled={unlinking === p.key}
                      className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded-lg hover:bg-red-500/10 transition"
                    >
                      {unlinking === p.key ? "..." : "Unlink"}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => openConnect(p.key)}
                    className="px-3 py-1.5 rounded-lg bg-[#6366f1] text-sm text-white hover:bg-[#5458e8] transition"
                  >
                    Connect
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Sync Stats */}
          <div className="mt-5 pt-4 border-t border-white/8 flex items-center gap-3 flex-wrap">
            <button
              onClick={handleSync}
              disabled={syncing || linkedCount === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6366f1] text-sm text-white font-medium hover:bg-[#5458e8] transition disabled:opacity-50"
            >
              {syncing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />{" "}
                  Syncing…
                </>
              ) : (
                <>🔄 Sync Stats</>
              )}
            </button>
            <p className="text-xs text-[#6b7280]">
              Fetch fresh stats from all linked platforms.
            </p>
            {syncMsg && (
              <span
                className={`text-xs px-2.5 py-1 rounded-full ${syncMsg.startsWith("✓") ? "text-green-400 bg-green-400/10" : "text-red-400 bg-red-400/10"}`}
              >
                {syncMsg}
              </span>
            )}
          </div>
        </section>

        {/* Danger Zone */}
        <section className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
          <h2 className="font-semibold text-base text-red-400 mb-3">
            ⚠️ Account Actions
          </h2>
          <p className="text-sm text-[#9ca3af] mb-4">
            Signing out will clear your session. You can log back in anytime.
          </p>
          <button
            onClick={logout}
            className="px-5 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/30 transition"
          >
            🚪 Sign Out
          </button>
        </section>
      </div>

      <ConnectPlatformModal
        open={connectOpen}
        platform={selectedPlatform}
        loading={connecting}
        onClose={() => setConnectOpen(false)}
        onSubmit={handleConnect}
      />
    </>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2.5">
      <p className="text-[10px] uppercase tracking-wide text-[#9ca3af]">
        {label}
      </p>
      <p className="text-sm font-medium mt-0.5 truncate">{value}</p>
    </div>
  );
}
