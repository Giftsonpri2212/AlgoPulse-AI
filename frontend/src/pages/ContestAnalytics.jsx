import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  AreaChart,
} from "recharts";
import { contestApi, authApi } from "../services/api";

// ─── helpers ────────────────────────────────────────────────────────────────
const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString());

function getTrendColor(trend) {
  if (trend === "UP") return "text-green-400";
  if (trend === "DOWN") return "text-red-400";
  return "text-[#6b7280]";
}
function getTrendIcon(trend) {
  if (trend === "UP") return "↑";
  if (trend === "DOWN") return "↓";
  return "—";
}

const CARD = "rounded-2xl border border-white/10 bg-[#0d1117]";
const LIMIT = 10;

// ─── Custom Tooltip ──────────────────────────────────────────────────────────
function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-white/10 bg-[#111827] px-4 py-3 shadow-2xl text-sm min-w-[180px]">
      <p className="text-[#9ca3af] text-xs mb-1.5 truncate max-w-[160px]">
        {d.title}
      </p>
      <p className="font-bold text-yellow-400 text-lg">{d.rating}</p>
      <p
        className={`text-xs mt-0.5 ${d.ratingChange >= 0 ? "text-green-400" : "text-red-400"}`}
      >
        {d.ratingChange > 0 ? "+" : ""}
        {d.ratingChange} rating
      </p>
      <p className="text-[#6b7280] text-xs mt-1">Rank #{fmt(d.ranking)}</p>
      <p className="text-[#6b7280] text-xs">
        Solved {d.problemsSolved}/{d.totalProblems}
      </p>
    </div>
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  sub,
  accent = "text-white",
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`${CARD} p-5`}
    >
      <div className="text-2xl mb-3">{icon}</div>
      <div className={`text-2xl font-extrabold tracking-tight ${accent}`}>
        {value}
      </div>
      <div className="text-sm text-[#6b7280] mt-1">{label}</div>
      {sub && <div className="text-xs text-[#4b5563] mt-0.5">{sub}</div>}
    </motion.div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function ContestAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [username, setUsername] = useState("");

  // fetch logged-in user's LC username, then load history
  useEffect(() => {
    (async () => {
      try {
        const me = await authApi.getMe();
        const lcUser = me?.data?.platforms?.leetcode;
        if (!lcUser) {
          setError("Link your LeetCode account in Settings first.");
          setLoading(false);
          return;
        }
        setUsername(lcUser);
        const res = await contestApi.getLCHistory(lcUser);
        if (res?.data?.success) {
          setData(res.data.data);
        } else {
          setError("Could not fetch contest history.");
        }
      } catch (e) {
        setError(
          e?.response?.data?.message || "Failed to load contest analytics.",
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const summary = data?.summary || {};
  const history = data?.history || []; // oldest → newest

  // Chart data: last 20 for readability
  const chartData = useMemo(() => history.slice(-20), [history]);

  // Table: newest first, limited or full
  const tableRows = useMemo(() => {
    const desc = [...history].reverse();
    return showAll ? desc : desc.slice(0, LIMIT);
  }, [history, showAll]);

  // ── Rating change per contest bar colour ──────────────────────────────────
  const maxAbsChange = useMemo(
    () => Math.max(1, ...history.map((c) => Math.abs(c.ratingChange))),
    [history],
  );

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading)
    return (
      <div className="p-6 flex items-center justify-center min-h-[70vh]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#6b7280] text-sm">Loading contest analytics…</p>
        </div>
      </div>
    );

  // ── Error / not linked ────────────────────────────────────────────────────
  if (error)
    return (
      <div className="p-6 flex items-center justify-center min-h-[70vh]">
        <div className={`${CARD} p-8 text-center max-w-md`}>
          <p className="text-4xl mb-4">🏅</p>
          <p className="font-semibold text-[#e5e7eb] text-lg mb-2">
            No Contest Data
          </p>
          <p className="text-sm text-[#6b7280]">{error}</p>
        </div>
      </div>
    );

  // ── No contests attended yet ──────────────────────────────────────────────
  if (!history.length)
    return (
      <div className="p-6 flex items-center justify-center min-h-[70vh]">
        <div className={`${CARD} p-8 text-center max-w-md`}>
          <p className="text-4xl mb-4">🟡</p>
          <p className="font-semibold text-[#e5e7eb] text-lg mb-2">
            No contests attended yet
          </p>
          <p className="text-sm text-[#6b7280]">
            Participate in a LeetCode Weekly or Biweekly contest, then sync your
            stats.
          </p>
          <a
            href="https://leetcode.com/contest/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 text-sm text-yellow-400 hover:text-yellow-300 underline transition"
          >
            Browse LeetCode Contests →
          </a>
        </div>
      </div>
    );

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            🏅 Contest Analytics
          </h1>
          <p className="text-sm text-[#9ca3af] mt-1">
            LeetCode ·{" "}
            <span className="text-yellow-400 font-medium">@{username}</span>
          </p>
        </div>
        {summary.badge && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-sm font-semibold w-fit">
            🏆 {summary.badge}
          </div>
        )}
      </div>

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="⭐"
          label="Contest Rating"
          value={fmt(summary.contestRating)}
          accent="text-yellow-400"
          delay={0}
        />
        <StatCard
          icon="🎯"
          label="Contests Attended"
          value={fmt(summary.totalContests)}
          accent="text-white"
          delay={0.05}
        />
        <StatCard
          icon="🥇"
          label="Best Rank"
          value={summary.bestRank ? `#${fmt(summary.bestRank)}` : "—"}
          accent="text-green-400"
          delay={0.1}
        />
        <StatCard
          icon="📊"
          label="Avg Rank"
          value={summary.avgRank ? `#${fmt(summary.avgRank)}` : "—"}
          sub={
            summary.topPercentage
              ? `Top ${Math.round(summary.topPercentage)}%`
              : null
          }
          accent="text-[#a78bfa]"
          delay={0.15}
        />
      </div>

      {/* ── Rating Progression Chart ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`${CARD} p-5`}
      >
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-semibold text-base">Rating Progression</h2>
          <span className="text-xs text-[#6b7280]">
            Last {chartData.length} contests
          </span>
        </div>
        <p className="text-xs text-[#4b5563] mb-5">
          Hover a point to see contest details
        </p>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="lcGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#eab308" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
            />
            <XAxis
              dataKey="date"
              stroke="#6b7280"
              tick={{ fontSize: 10 }}
              interval="preserveStartEnd"
              tickFormatter={(v) => v.slice(0, 6)}
            />
            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 11 }}
              domain={["auto", "auto"]}
              width={42}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="rating"
              stroke="#eab308"
              strokeWidth={2.5}
              fill="url(#lcGrad)"
              dot={{ r: 4, fill: "#eab308", strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "#fde047" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* ── Rating Change per Contest ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className={`${CARD} p-5`}
      >
        <h2 className="font-semibold text-base mb-1">
          Rating Change per Contest
        </h2>
        <p className="text-xs text-[#4b5563] mb-5">
          Green = gained · Red = lost · last {Math.min(history.length, 20)}{" "}
          contests
        </p>
        <div className="flex items-end gap-1.5 h-28 overflow-x-auto pb-1">
          {chartData.map((c, i) => {
            const pct = Math.abs(c.ratingChange) / maxAbsChange;
            const h = Math.max(8, Math.round(pct * 100));
            const pos = c.ratingChange >= 0;
            return (
              <div
                key={i}
                className="flex flex-col items-center gap-1 min-w-[22px] group relative"
              >
                <div
                  style={{ height: `${h}px` }}
                  className={`w-4 rounded-sm transition-all ${pos ? "bg-green-500/70 group-hover:bg-green-400" : "bg-red-500/70 group-hover:bg-red-400"}`}
                />
                {/* tooltip on hover */}
                <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-[#111827] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition z-10 shadow-xl">
                  <p className="text-[#9ca3af] truncate max-w-[120px]">
                    {c.title}
                  </p>
                  <p
                    className={`font-bold ${pos ? "text-green-400" : "text-red-400"}`}
                  >
                    {pos ? "+" : ""}
                    {c.ratingChange}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* ── Contest History Table ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={`${CARD} overflow-hidden`}
      >
        {/* table header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-semibold">Contest History</h2>
            <p className="text-xs text-[#6b7280] mt-0.5">
              Showing {tableRows.length} of {history.length} contests · Most
              recent first
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full font-semibold border text-yellow-400 bg-yellow-400/10 border-yellow-400/20">
            LeetCode
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                {[
                  "#",
                  "Contest",
                  "Rating",
                  "Change",
                  "Rank",
                  "Solved",
                  "Date",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left py-3 px-4 text-[#6b7280] font-medium"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {tableRows.map((c, i) => (
                  <motion.tr
                    key={c.title + i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i, 8) * 0.03 }}
                    className="border-b border-white/5 hover:bg-white/[0.03] transition"
                  >
                    <td className="py-3.5 px-4 text-[#6b7280]">{i + 1}</td>
                    <td className="py-3.5 px-4 font-medium text-[#e5e7eb] max-w-[200px]">
                      <span className="block truncate" title={c.title}>
                        {c.title}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-yellow-400">
                      {c.rating}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-semibold ${c.ratingChange > 0 ? "text-green-400" : c.ratingChange < 0 ? "text-red-400" : "text-[#6b7280]"}`}
                    >
                      {c.ratingChange > 0 ? "+" : ""}
                      {c.ratingChange}
                    </td>
                    <td className="py-3.5 px-4 text-[#9ca3af]">
                      <span className="flex items-center gap-1.5">
                        #{fmt(c.ranking)}
                        <span className={`text-xs ${getTrendColor(c.trend)}`}>
                          {getTrendIcon(c.trend)}
                        </span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`font-medium ${c.problemsSolved === c.totalProblems ? "text-green-400" : "text-[#9ca3af]"}`}
                      >
                        {c.problemsSolved}
                        <span className="text-[#6b7280] font-normal">
                          /{c.totalProblems}
                        </span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#6b7280] whitespace-nowrap">
                      {c.date}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Show more / less */}
        {history.length > LIMIT && (
          <div className="p-4 border-t border-white/5 text-center">
            <button
              onClick={() => setShowAll((v) => !v)}
              className="text-sm text-yellow-400 hover:text-yellow-300 transition font-semibold"
            >
              {showAll
                ? "Show less ↑"
                : `Show all ${history.length} contests ↓`}
            </button>
          </div>
        )}
      </motion.div>

      {/* ── Quick stats row ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className={`${CARD} p-5`}
      >
        <h2 className="font-semibold mb-4">Performance Breakdown</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <MiniStat
            label="Peak Rating"
            value={fmt(summary.bestRating)}
            accent="text-yellow-400"
          />
          <MiniStat
            label="Total Solved"
            value={fmt(history.reduce((s, c) => s + c.problemsSolved, 0))}
          />
          <MiniStat
            label="Full Solves"
            value={
              history.filter((c) => c.problemsSolved === c.totalProblems).length
            }
            accent="text-green-400"
          />
          <MiniStat
            label="Global Rank"
            value={
              summary.globalRanking ? `#${fmt(summary.globalRanking)}` : "—"
            }
            accent="text-[#a78bfa]"
          />
        </div>
      </motion.div>
    </div>
  );
}

function MiniStat({ label, value, accent = "text-white" }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3">
      <p className="text-[#6b7280] text-xs mb-1">{label}</p>
      <p className={`text-xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}
