import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const PLATFORM_META = {
  leetcode: {
    label: "LeetCode",
    icon: "🟡",
    color: "#f59e0b",
    bg: "from-yellow-500/10 to-transparent",
  },
  codeforces: {
    label: "Codeforces",
    icon: "🔵",
    color: "#3b82f6",
    bg: "from-blue-500/10 to-transparent",
  },
  codechef: {
    label: "CodeChef",
    icon: "🟤",
    color: "#b45309",
    bg: "from-amber-700/10 to-transparent",
  },
};

const CF_RANK_COLORS = {
  newbie: "#9ca3af",
  pupil: "#22c55e",
  specialist: "#06b6d4",
  expert: "#3b82f6",
  "candidate master": "#a855f7",
  master: "#f97316",
  "international master": "#f97316",
  grandmaster: "#ef4444",
  "international grandmaster": "#ef4444",
  "legendary grandmaster": "#ef4444",
};

export default function PlatformStatsModal({
  open,
  platform,
  stats,
  loading,
  error,
  onClose,
}) {
  const overlayRef = useRef(null);
  const meta = PLATFORM_META[platform] || {
    label: platform,
    icon: "💻",
    color: "#6366f1",
    bg: "from-indigo-500/10 to-transparent",
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={overlayRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === overlayRef.current) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 24 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d1117] shadow-2xl overflow-hidden"
          >
            {/* Gradient Header */}
            <div
              className={`bg-gradient-to-r ${meta.bg} border-b border-white/8 px-6 py-5`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="h-11 w-11 rounded-xl flex items-center justify-center text-2xl shadow-lg"
                    style={{
                      background: `${meta.color}18`,
                      border: `1px solid ${meta.color}33`,
                    }}
                  >
                    {meta.icon}
                  </div>
                  <div>
                    <h3
                      className="font-bold text-lg leading-tight"
                      style={{ color: meta.color }}
                    >
                      {meta.label}
                    </h3>
                    {stats?.username && (
                      <p className="text-xs text-[#6b7280]">
                        @{stats.username}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="h-8 w-8 rounded-full flex items-center justify-center text-[#6b7280] hover:text-white hover:bg-white/10 transition text-sm"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 max-h-[70vh] overflow-y-auto">
              {loading && (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div
                    className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin"
                    style={{
                      borderColor: `${meta.color}60`,
                      borderTopColor: "transparent",
                    }}
                  />
                  <p className="text-sm text-[#6b7280]">Fetching stats…</p>
                </div>
              )}

              {error && !loading && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-4 text-sm text-red-300 text-center space-y-1">
                  <p className="font-semibold">Unable to load</p>
                  <p className="text-red-400/70 text-xs">{error}</p>
                </div>
              )}

              {!loading && !error && stats && (
                <StatsBody platform={platform} stats={stats} meta={meta} />
              )}

              {!loading && !error && !stats && (
                <div className="text-center py-10 space-y-2">
                  <p className="text-3xl">📭</p>
                  <p className="text-sm font-medium text-[#e5e7eb]">
                    No stats yet
                  </p>
                  <p className="text-xs text-[#6b7280]">
                    Sync your platforms to populate data.
                  </p>
                </div>
              )}
            </div>

            {stats?.lastUpdated && (
              <div className="border-t border-white/5 px-5 py-2.5 text-xs text-[#6b7280] flex justify-between">
                <span>Last synced</span>
                <span>{new Date(stats.lastUpdated).toLocaleString()}</span>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Per-platform body components ──────────────────────────────────────── */

function StatsBody({ platform, stats, meta }) {
  if (platform === "leetcode")
    return <LeetCodeBody stats={stats} meta={meta} />;
  if (platform === "codeforces")
    return <CodeforcesBody stats={stats} meta={meta} />;
  if (platform === "codechef")
    return <CodeChefBody stats={stats} meta={meta} />;
  return null;
}

/* ── LeetCode ──────────────────────────────────────────────────────────── */
function LeetCodeBody({ stats, meta }) {
  const total = stats.totalSolved ?? 0;
  const easy = stats.easySolved ?? 0;
  const medium = stats.mediumSolved ?? 0;
  const hard = stats.hardSolved ?? 0;

  return (
    <div className="space-y-5">
      {/* Top 4 stat cards */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Total", value: total, color: "#e5e7eb" },
          { label: "Easy", value: easy, color: "#22c55e" },
          { label: "Medium", value: medium, color: "#f59e0b" },
          { label: "Hard", value: hard, color: "#ef4444" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="rounded-xl border border-white/8 bg-white/[0.03] p-3 text-center"
          >
            <p className="text-2xl font-extrabold" style={{ color }}>
              {value}
            </p>
            <p className="text-[10px] text-[#6b7280] mt-1 uppercase tracking-widest">
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* Difficulty bar */}
      {total > 0 && (
        <div>
          <p className="text-xs text-[#6b7280] mb-2 font-medium">
            Difficulty Breakdown
          </p>
          <div className="flex h-2.5 rounded-full overflow-hidden gap-px">
            <div
              className="bg-green-500  transition-all duration-700 rounded-l-full"
              style={{ width: `${(easy / total) * 100}%` }}
            />
            <div
              className="bg-yellow-500 transition-all duration-700"
              style={{ width: `${(medium / total) * 100}%` }}
            />
            <div
              className="bg-red-500    transition-all duration-700 rounded-r-full"
              style={{ width: `${(hard / total) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-[#6b7280] mt-1.5">
            <span className="text-green-400">
              Easy {Math.round((easy / total) * 100)}%
            </span>
            <span className="text-yellow-400">
              Medium {Math.round((medium / total) * 100)}%
            </span>
            <span className="text-red-400">
              Hard {Math.round((hard / total) * 100)}%
            </span>
          </div>
        </div>
      )}

      {/* Extra info rows */}
      <div className="rounded-xl border border-white/8 bg-white/[0.02] divide-y divide-white/5">
        <InfoRow
          icon="🏅"
          label="Global Ranking"
          value={stats.ranking ? `#${stats.ranking.toLocaleString()}` : "—"}
        />
        <InfoRow
          icon="🔥"
          label="Current Streak"
          value={stats.streak ? `${stats.streak} days` : "—"}
          accent="text-orange-400"
        />
        <InfoRow
          icon="📅"
          label="Active Days"
          value={
            stats.totalActiveDays
              ? `${stats.totalActiveDays} days this year`
              : "—"
          }
        />
      </div>

      {/* Contest stats */}
      {stats.contestRating > 0 && (
        <div>
          <p className="text-xs text-[#6b7280] mb-2 font-medium">
            Contest Stats
          </p>
          <div className="rounded-xl border border-white/8 bg-white/[0.02] divide-y divide-white/5">
            <InfoRow
              icon="⭐"
              label="Contest Rating"
              value={stats.contestRating}
              accent="text-yellow-400"
            />
            <InfoRow
              icon="🌍"
              label="Contest Rank"
              value={
                stats.contestRanking
                  ? `#${stats.contestRanking.toLocaleString()}`
                  : "—"
              }
            />
            <InfoRow
              icon="🏆"
              label="Contests Attended"
              value={stats.contestsAttended || 0}
            />
            {stats.contestTopPct != null && (
              <InfoRow
                icon="📊"
                label="Top Percentile"
                value={`Top ${Math.round(stats.contestTopPct)}%`}
                accent="text-green-400"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Codeforces ────────────────────────────────────────────────────────── */
function CodeforcesBody({ stats, meta }) {
  const rankColor = CF_RANK_COLORS[stats.rank?.toLowerCase()] || "#9ca3af";
  const maxRankColor =
    CF_RANK_COLORS[stats.maxRank?.toLowerCase()] || "#9ca3af";

  const chartData =
    Array.isArray(stats.ratingHistory) && stats.ratingHistory.length
      ? stats.ratingHistory.slice(-15).map((c, i) => ({
          name: c.contestName ? c.contestName.slice(0, 12) : `#${i + 1}`,
          rating: c.rating,
          change: c.ratingChange,
        }))
      : [];

  return (
    <div className="space-y-4">
      {/* Rating hero */}
      <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-[#6b7280] mb-1">Current Rating</p>
          <p className="text-4xl font-extrabold" style={{ color: rankColor }}>
            {stats.rating || "Unrated"}
          </p>
          <p
            className="text-sm mt-1 font-semibold capitalize"
            style={{ color: rankColor }}
          >
            {capitalize(stats.rank || "Unrated")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#6b7280] mb-1">Peak Rating</p>
          <p className="text-2xl font-bold" style={{ color: maxRankColor }}>
            {stats.maxRating || "—"}
          </p>
          <p
            className="text-xs mt-1 capitalize"
            style={{ color: maxRankColor }}
          >
            {capitalize(stats.maxRank || "—")}
          </p>
        </div>
      </div>

      {/* Problems solved grid */}
      <div>
        <p className="text-xs text-[#6b7280] mb-2 font-medium">
          Problems Solved
        </p>
        <div className="grid grid-cols-3 gap-2">
          <StatCard
            icon="✅"
            label="All Time"
            value={stats.problemsSolved ?? "—"}
            color="#22c55e"
          />
          <StatCard
            icon="📅"
            label="Last Year"
            value={stats.problemsSolvedLastYear ?? "—"}
            color="#60a5fa"
          />
          <StatCard
            icon="🗓️"
            label="Last Month"
            value={stats.problemsSolvedLastMonth ?? "—"}
            color="#a78bfa"
          />
        </div>
      </div>

      {/* Streak + Contests */}
      <div className="grid grid-cols-3 gap-2">
        <StatCard
          icon="🔥"
          label="Cur. Streak"
          value={stats.currentStreak != null ? `${stats.currentStreak}d` : "—"}
          color="#f97316"
        />
        <StatCard
          icon="⚡"
          label="Max Streak"
          value={stats.maxStreak != null ? `${stats.maxStreak}d` : "—"}
          color="#fbbf24"
        />
        <StatCard
          icon="🏆"
          label="Contests"
          value={stats.contestsCount ?? "—"}
          color="#3b82f6"
        />
      </div>

      {/* Rating history mini chart */}
      {chartData.length > 1 && (
        <div>
          <p className="text-xs text-[#6b7280] mb-2 font-medium">
            Rating History (last {chartData.length} contests)
          </p>
          <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.04)"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 9, fill: "#6b7280" }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 9, fill: "#6b7280" }}
                  domain={["auto", "auto"]}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v, n, p) => [
                    v,
                    n === "rating" ? "Rating" : "Change",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="rating"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#3b82f6", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── CodeChef ──────────────────────────────────────────────────────────── */
function CodeChefBody({ stats, meta }) {
  return (
    <div className="space-y-4">
      {/* Rating hero */}
      <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-[#6b7280] mb-1">Current Rating</p>
          <p className="text-4xl font-extrabold text-amber-400">
            {stats.rating || "Unrated"}
          </p>
          <p className="text-sm text-amber-500/80 mt-1">{stats.stars || "—"}</p>
        </div>
        <div className="text-right space-y-1">
          <p className="text-xs text-[#6b7280]">Global Rank</p>
          <p className="text-xl font-bold text-amber-300">
            #{(stats.globalRank || 0).toLocaleString()}
          </p>
          <p className="text-xs text-[#6b7280] mt-2">Country Rank</p>
          <p className="text-lg font-semibold text-violet-300">
            #{(stats.countryRank || 0).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon="🏆"
          label="Contests Joined"
          value={stats.contestsCount ?? "—"}
          color="#f59e0b"
        />
        <StatCard
          icon="📈"
          label="Highest Rating"
          value={stats.highestRating || stats.rating || "—"}
          color="#fb923c"
        />
      </div>
    </div>
  );
}

/* ─── Shared sub-components ─────────────────────────────────────────────── */

function StatCard({ icon, label, value, color, large }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 text-center">
      <p className="text-lg mb-0.5">{icon}</p>
      <p
        className={`font-extrabold ${large ? "text-2xl" : "text-xl"}`}
        style={{ color }}
      >
        {value}
      </p>
      <p className="text-[10px] text-[#6b7280] mt-1 leading-tight">{label}</p>
    </div>
  );
}

function InfoRow({ icon, label, value, accent }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="text-sm text-[#9ca3af] flex items-center gap-2">
        <span>{icon}</span>
        {label}
      </span>
      <span className={`text-sm font-semibold ${accent || "text-white"}`}>
        {value ?? "—"}
      </span>
    </div>
  );
}

function capitalize(str) {
  return String(str).replace(/\b\w/g, (c) => c.toUpperCase());
}
