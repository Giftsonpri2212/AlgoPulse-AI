import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { statsApi, contestApi, platformApi } from "../services/api";
import InfoTooltip from "../components/ui/InfoTooltip";

const LIMIT = 10;
const CARD = "rounded-2xl border border-white/10 bg-[#0d1117]";

const CF_RANK_COLORS = {
  newbie: "#9ca3af",
  pupil: "#22c55e",
  specialist: "#06b6d4",
  expert: "#3b82f6",
  "candidate master": "#a855f7",
  master: "#f97316",
  grandmaster: "#ef4444",
};

const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString());

// ── Tooltips ────────────────────────────────────────────────────────────────
function CFTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 shadow-xl text-sm">
      <p className="text-[#9ca3af] text-xs mb-1 truncate max-w-[160px]">
        {d.name}
      </p>
      <p className="font-bold text-blue-400 text-base">{d.rating}</p>
    </div>
  );
}

function LCTooltip({ active, payload }) {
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

// ── Sub-components ───────────────────────────────────────────────────────────
function SummaryCard({
  icon,
  label,
  value,
  accent = "text-white",
  delay = 0,
  tip,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`${CARD} p-5`}
    >
      <div className="text-2xl mb-2">{icon}</div>
      <div className={`text-2xl font-extrabold ${accent}`}>{value}</div>
      <p className="text-xs text-[#6b7280] mt-1 flex items-center">
        {label}
        {tip && <InfoTooltip text={tip} />}
      </p>
    </motion.div>
  );
}

function EmptyState({ icon, msg, link }) {
  return (
    <div className={`${CARD} p-10 text-center`}>
      <p className="text-4xl mb-3">{icon}</p>
      <p className="text-[#e5e7eb] font-semibold">No contest history yet</p>
      <p className="text-[#6b7280] text-sm mt-1">{msg}</p>
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-3 text-sm underline text-yellow-400 hover:text-yellow-300 transition"
        >
          Browse contests →
        </a>
      )}
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function ContestHistory() {
  const [tab, setTab] = useState("cf");
  // CF
  const [cfData, setCfData] = useState(null);
  const [cfUser, setCfUser] = useState("");
  const [cfLoading, setCfLoading] = useState(true);
  const [cfShowAll, setCfShowAll] = useState(false);
  // LC
  const [lcData, setLcData] = useState(null);
  const [lcUser, setLcUser] = useState("");
  const [lcLoading, setLcLoading] = useState(true);
  const [lcShowAll, setLcShowAll] = useState(false);
  const [lcError, setLcError] = useState("");
  // CC
  const [ccData, setCcData] = useState(null);
  const [ccUser, setCcUser] = useState("");

  // Use platformApi (not authApi.getMe) — getMe doesn't return platforms
  useEffect(() => {
    (async () => {
      try {
        const [pfRes, ovRes] = await Promise.all([
          platformApi.getMyPlatforms(),
          statsApi.getOverview(),
        ]);
        const platforms = pfRes?.data?.platforms || {};
        const overview = ovRes?.data?.data;

        // CF ── stored data
        setCfUser(platforms.codeforces || "");
        setCfData(overview?.codeforces?.stats || null);
        setCfLoading(false);

        // CC ── stored data
        setCcUser(platforms.codechef || "");
        setCcData(overview?.codechef?.stats || null);

        // LC ── live from endpoint using stored username
        const lcUsername = platforms.leetcode;
        setLcUser(lcUsername || "");
        if (lcUsername) {
          try {
            const lcRes = await contestApi.getLCHistory(lcUsername);
            if (lcRes?.data?.success) setLcData(lcRes.data.data);
            else setLcError("Could not fetch LeetCode contest history.");
          } catch {
            setLcError("Failed to load LeetCode contests.");
          }
        } else {
          setLcError("Link your LeetCode account in Settings.");
        }
        setLcLoading(false);
      } catch {
        setCfLoading(false);
        setLcLoading(false);
      }
    })();
  }, []);

  // ── CF derived data ────────────────────────────────────────────────────────
  const cfContests = useMemo(() => {
    if (!cfData?.ratingHistory?.length) return [];
    return [...cfData.ratingHistory]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((c, i, arr) => {
        const prev = arr[i + 1]?.rating ?? c.rating;
        return {
          contestName: c.contestName || `Contest #${c.contestId}`,
          rating: c.rating,
          ratingChange: c.ratingChange ?? c.rating - prev,
          date: c.date
            ? new Date(c.date).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "—",
        };
      });
  }, [cfData]);

  const cfChartData = useMemo(() => {
    if (!cfData?.ratingHistory?.length) return [];
    return [...cfData.ratingHistory]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((c, i) => ({
        rating: c.rating,
        name: c.contestName || `C${i + 1}`,
        date: c.date
          ? new Date(c.date).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
            })
          : "",
      }));
  }, [cfData]);

  const cfBestRating = cfData?.maxRating || 0;
  const cfBestRank = cfContests.length
    ? Math.min(...cfContests.map((_, i) => i + 1))
    : null; // placeholder; CF doesn't store per-contest rank
  const rankColor = CF_RANK_COLORS[cfData?.rank?.toLowerCase()] || "#9ca3af";
  const cfTableRows = cfShowAll ? cfContests : cfContests.slice(0, LIMIT);

  // ── LC derived data ────────────────────────────────────────────────────────
  const lcHistory = lcData?.history || []; // oldest → newest
  const lcSummary = lcData?.summary || {};
  const lcChartData = useMemo(() => lcHistory.slice(-20), [lcHistory]);
  const lcTableRows = useMemo(() => {
    const desc = [...lcHistory].reverse(); // newest first for table
    return lcShowAll ? desc : desc.slice(0, LIMIT);
  }, [lcHistory, lcShowAll]);
  const lcMaxAbsChange = useMemo(
    () => Math.max(1, ...lcHistory.map((c) => Math.abs(c.ratingChange))),
    [lcHistory],
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Contest History</h1>
        <p className="text-sm text-[#9ca3af] mt-1">
          Your competitive programming performance across all platforms.
        </p>
      </div>

      {/* Platform Tabs */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setTab("cf")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition border ${
            tab === "cf"
              ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
              : "bg-white/5 text-[#6b7280] border-white/10 hover:text-white"
          }`}
        >
          🔵 Codeforces
          {cfUser && <span className="text-[10px] opacity-60">@{cfUser}</span>}
          {cfContests.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/20">
              {cfContests.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("lc")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition border ${
            tab === "lc"
              ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
              : "bg-white/5 text-[#6b7280] border-white/10 hover:text-white"
          }`}
        >
          🟡 LeetCode
          {lcUser && <span className="text-[10px] opacity-60">@{lcUser}</span>}
          {lcHistory.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-yellow-500/20">
              {lcHistory.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("cc")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition border ${
            tab === "cc"
              ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
              : "bg-white/5 text-[#6b7280] border-white/10 hover:text-white"
          }`}
        >
          🟠 CodeChef
          {ccUser && <span className="text-[10px] opacity-60">@{ccUser}</span>}
        </button>
      </div>

      {/* ── CODEFORCES TAB ── */}
      <AnimatePresence mode="wait">
        {tab === "cf" && (
          <motion.div
            key="cf"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="space-y-5"
          >
            {cfLoading ? (
              <Spinner color="border-blue-400" />
            ) : !cfContests.length ? (
              <EmptyState
                icon="🔵"
                msg="Connect Codeforces and sync stats to see your contest history."
              />
            ) : (
              <>
                {/* CF Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <SummaryCard
                    icon="🎯"
                    label="Contests"
                    value={cfContests.length}
                    delay={0}
                    tip="Total number of Codeforces rated contests you have participated in."
                  />
                  <SummaryCard
                    icon="⭐"
                    label="Rating"
                    value={cfData?.rating || "—"}
                    accent={rankColor}
                    delay={0.05}
                    tip="Your current Codeforces rating. Ranges: Newbie <1200, Pupil 1200–1399, Specialist 1400–1599, Expert 1600–1899, Candidate Master 1900–2099, Master 2100+."
                  />
                  <SummaryCard
                    icon="🥇"
                    label="Max Rating"
                    value={cfBestRating || "—"}
                    accent="text-yellow-400"
                    delay={0.1}
                    tip="The highest rating you have ever reached on Codeforces across all contests."
                  />
                  <SummaryCard
                    icon="🏷️"
                    label="Rank"
                    value={cfData?.rank ? capitalize(cfData.rank) : "—"}
                    accent={rankColor}
                    delay={0.15}
                    tip="Your current Codeforces rank title based on rating. Changes each time your rating changes."
                  />
                </div>

                {/* CF Rating Chart */}
                {cfChartData.length > 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className={`${CARD} p-5`}
                  >
                    <h2 className="font-semibold mb-1">Rating Progression</h2>
                    <p className="text-xs text-[#6b7280] mb-4">
                      All {cfChartData.length} contests
                    </p>
                    <ResponsiveContainer width="100%" height={230}>
                      <LineChart data={cfChartData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="rgba(255,255,255,0.04)"
                        />
                        <XAxis
                          dataKey="date"
                          stroke="#6b7280"
                          tick={{ fontSize: 10 }}
                          interval="preserveStartEnd"
                        />
                        <YAxis
                          stroke="#6b7280"
                          tick={{ fontSize: 11 }}
                          domain={["auto", "auto"]}
                          width={40}
                        />
                        <Tooltip content={<CFTooltip />} />
                        <Line
                          type="monotone"
                          dataKey="rating"
                          stroke="#3b82f6"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: "#3b82f6", strokeWidth: 0 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </motion.div>
                )}

                {/* CF Table */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className={`${CARD} overflow-hidden`}
                >
                  <div className="p-5 border-b border-white/5 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="font-semibold">Contest History</h2>
                      <p className="text-xs text-[#6b7280] mt-0.5">
                        Showing {cfTableRows.length} of {cfContests.length} ·
                        Max rating: {cfBestRating || "—"}
                      </p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full font-semibold border text-blue-400 bg-blue-400/10 border-blue-400/20">
                      Codeforces
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/5 bg-white/[0.02]">
                          {["#", "Contest", "Rating", "Change", "Date"].map(
                            (h) => (
                              <th
                                key={h}
                                className="text-left py-3 px-5 text-[#6b7280] font-medium"
                              >
                                {h}
                              </th>
                            ),
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {cfTableRows.map((c, i) => (
                          <motion.tr
                            key={i}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: Math.min(i, 8) * 0.03 }}
                            className="border-b border-white/5 hover:bg-white/[0.03] transition"
                          >
                            <td className="py-3.5 px-5 text-[#6b7280]">
                              {i + 1}
                            </td>
                            <td className="py-3.5 px-5 font-medium text-[#e5e7eb] max-w-[220px]">
                              <span
                                className="block truncate"
                                title={c.contestName}
                              >
                                {c.contestName}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 font-bold text-blue-400">
                              {c.rating}
                            </td>
                            <td
                              className={`py-3.5 px-5 font-semibold ${c.ratingChange > 0 ? "text-green-400" : c.ratingChange < 0 ? "text-red-400" : "text-[#6b7280]"}`}
                            >
                              {c.ratingChange > 0 ? "+" : ""}
                              {c.ratingChange}
                            </td>
                            <td className="py-3.5 px-5 text-[#6b7280]">
                              {c.date}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {cfContests.length > LIMIT && (
                    <div className="p-4 text-center border-t border-white/5">
                      <button
                        onClick={() => setCfShowAll((v) => !v)}
                        className="text-sm text-blue-400 hover:text-blue-300 font-semibold transition"
                      >
                        {cfShowAll
                          ? "Show less ↑"
                          : `Show all ${cfContests.length} contests ↓`}
                      </button>
                    </div>
                  )}
                </motion.div>
              </>
            )}
          </motion.div>
        )}

        {/* ── LEETCODE TAB ── */}
        {tab === "lc" && (
          <motion.div
            key="lc"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="space-y-5"
          >
            {lcLoading ? (
              <Spinner color="border-yellow-400" />
            ) : lcError && !lcHistory.length ? (
              <EmptyState
                icon="🟡"
                msg={lcError}
                link="https://leetcode.com/contest/"
              />
            ) : !lcHistory.length ? (
              <EmptyState
                icon="🟡"
                msg="Attend a LeetCode contest and sync to see your history."
                link="https://leetcode.com/contest/"
              />
            ) : (
              <>
                {/* LC Summary Cards — no Rating card since chart shows full progression */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <SummaryCard
                    icon="🎯"
                    label="Contests"
                    value={fmt(lcSummary.totalContests)}
                    delay={0}
                    tip="Total number of LeetCode weekly/biweekly contests you have attended."
                  />
                  <SummaryCard
                    icon="🥇"
                    label="Best Rank"
                    value={
                      lcSummary.bestRank ? `#${fmt(lcSummary.bestRank)}` : "—"
                    }
                    accent="text-green-400"
                    delay={0.05}
                    tip="Your single best contest finish rank. Lower is better — rank #1 means you finished first in that contest globally."
                  />
                  <SummaryCard
                    icon="📊"
                    label="Avg Rank"
                    value={
                      lcSummary.avgRank ? `#${fmt(lcSummary.avgRank)}` : "—"
                    }
                    accent="text-[#a78bfa]"
                    delay={0.1}
                    tip="Your average finish rank across all attended contests. Reflects your typical performance level."
                  />
                  <SummaryCard
                    icon="🏆"
                    label="Peak Rating"
                    value={fmt(lcSummary.bestRating || lcSummary.contestRating)}
                    accent="text-yellow-400"
                    delay={0.15}
                    tip="The highest contest rating you ever reached on LeetCode. Rating starts at 1500 and changes based on performance relative to other contestants."
                  />
                </div>

                {/* LC Rating Chart */}
                {lcChartData.length > 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className={`${CARD} p-5`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h2 className="font-semibold">Rating Progression</h2>
                      {lcSummary.topPercentage && (
                        <span className="text-xs text-green-400 font-medium">
                          Top {Math.round(lcSummary.topPercentage)}%
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6b7280] mb-4">
                      Last {lcChartData.length} contests
                    </p>
                    <ResponsiveContainer width="100%" height={230}>
                      <AreaChart data={lcChartData}>
                        <defs>
                          <linearGradient
                            id="lcGrad"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#eab308"
                              stopOpacity={0.25}
                            />
                            <stop
                              offset="95%"
                              stopColor="#eab308"
                              stopOpacity={0}
                            />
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
                        <Tooltip content={<LCTooltip />} />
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
                )}

                {/* LC Rating Change Bars */}
                {lcChartData.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className={`${CARD} p-5`}
                  >
                    <h2 className="font-semibold mb-1">
                      Rating Change per Contest
                    </h2>
                    <p className="text-xs text-[#4b5563] mb-4">
                      🟢 gained · 🔴 lost
                    </p>
                    <div className="flex items-end gap-1.5 h-24 overflow-x-auto pb-1">
                      {lcChartData.map((c, i) => {
                        const pct = Math.abs(c.ratingChange) / lcMaxAbsChange;
                        const h = Math.max(6, Math.round(pct * 88));
                        const pos = c.ratingChange >= 0;
                        return (
                          <div
                            key={i}
                            className="flex flex-col items-center gap-1 min-w-[20px] group relative"
                          >
                            <div
                              style={{ height: `${h}px` }}
                              className={`w-3.5 rounded-sm transition-all ${pos ? "bg-green-500/70 group-hover:bg-green-400" : "bg-red-500/70 group-hover:bg-red-400"}`}
                            />
                            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-[#111827] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-10 shadow-xl transition">
                              <p className="text-[#9ca3af] truncate max-w-[110px]">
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
                )}

                {/* LC Table */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className={`${CARD} overflow-hidden`}
                >
                  <div className="p-5 border-b border-white/5 flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="font-semibold">Contest History</h2>
                      <p className="text-xs text-[#6b7280] mt-0.5">
                        Showing {lcTableRows.length} of {lcHistory.length} ·
                        Peak: {fmt(lcSummary.bestRating)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {lcSummary.badge && (
                        <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-medium">
                          🏆 {lcSummary.badge}
                        </span>
                      )}
                      <span className="text-xs px-2.5 py-1 rounded-full font-semibold border text-yellow-400 bg-yellow-400/10 border-yellow-400/20">
                        LeetCode
                      </span>
                    </div>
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
                        {lcTableRows.map((c, i) => (
                          <motion.tr
                            key={i}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: Math.min(i, 8) * 0.03 }}
                            className="border-b border-white/5 hover:bg-white/[0.03] transition"
                          >
                            <td className="py-3.5 px-4 text-[#6b7280]">
                              {i + 1}
                            </td>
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
                              <span className="flex items-center gap-1">
                                #{fmt(c.ranking)}
                                <span
                                  className={`text-xs ${c.trend === "UP" ? "text-green-400" : c.trend === "DOWN" ? "text-red-400" : "text-[#6b7280]"}`}
                                >
                                  {c.trend === "UP"
                                    ? "↑"
                                    : c.trend === "DOWN"
                                      ? "↓"
                                      : ""}
                                </span>
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={
                                  c.problemsSolved === c.totalProblems
                                    ? "text-green-400 font-medium"
                                    : "text-[#9ca3af]"
                                }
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
                      </tbody>
                    </table>
                  </div>
                  {lcHistory.length > LIMIT && (
                    <div className="p-4 text-center border-t border-white/5">
                      <button
                        onClick={() => setLcShowAll((v) => !v)}
                        className="text-sm text-yellow-400 hover:text-yellow-300 font-semibold transition"
                      >
                        {lcShowAll
                          ? "Show less ↑"
                          : `Show all ${lcHistory.length} contests ↓`}
                      </button>
                    </div>
                  )}
                </motion.div>
              </>
            )}
          </motion.div>
        )}

        {/* ── CODECHEF TAB ── */}
        {tab === "cc" && (
          <motion.div
            key="cc"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="space-y-5"
          >
            {!ccUser ? (
              <EmptyState
                icon="🟠"
                msg="Link your CodeChef account in Settings to see stats."
              />
            ) : !ccData ? (
              <EmptyState icon="🟠" msg="Sync Stats to fetch CodeChef data." />
            ) : (
              <>
                {/* CC Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <SummaryCard
                    icon="⭐"
                    label="Current Rating"
                    value={ccData.rating || "—"}
                    accent="text-amber-400"
                    delay={0}
                    tip="Your current CodeChef rating. Determines your star tier: 1★ <1200, 2★ 1200–1399, 3★ 1400–1599, 4★ 1600–1799, 5★ 1800–1999, 6★ 2000–2499, 7★ 2500+."
                  />
                  <SummaryCard
                    icon="🏆"
                    label="Highest Rating"
                    value={ccData.highestRating || "—"}
                    accent="text-amber-300"
                    delay={0.05}
                    tip="The highest rating you ever achieved on CodeChef, shown on your profile as your peak performance."
                  />
                  <SummaryCard
                    icon="🌟"
                    label="Stars"
                    value={ccData.stars || "—"}
                    accent="text-yellow-300"
                    delay={0.1}
                    tip="Star rating on CodeChef based on your current rating. Higher stars = more experience. Max is 7★."
                  />
                  <SummaryCard
                    icon="🌍"
                    label="Global Rank"
                    value={
                      ccData.globalRank ? `#${fmt(ccData.globalRank)}` : "—"
                    }
                    delay={0.15}
                    tip="Your rank among all CodeChef users worldwide based on current rating."
                  />
                  <SummaryCard
                    icon="🇮🇳"
                    label="Country Rank"
                    value={
                      ccData.countryRank ? `#${fmt(ccData.countryRank)}` : "—"
                    }
                    delay={0.2}
                    tip="Your rank among CodeChef users from your country based on current rating."
                  />
                  <SummaryCard
                    icon="🎯"
                    label="Contests"
                    value={ccData.contestsCount || "—"}
                    delay={0.25}
                    tip="Total number of CodeChef rated contests (Starters, Cook-Offs, Long Challenges) you have participated in."
                  />
                </div>

                {/* Rating visual */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className={`${CARD} p-5`}
                >
                  <h2 className="font-semibold mb-1">Rating Overview</h2>
                  <p className="text-xs text-[#6b7280] mb-5">
                    CodeChef does not provide per-contest rating history via API
                  </p>
                  <div className="space-y-4">
                    {/* Current vs Highest bar */}
                    {ccData.highestRating > 0 && (
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-[#9ca3af]">Current Rating</span>
                          <span className="font-bold text-amber-400">
                            {ccData.rating}
                          </span>
                        </div>
                        <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all"
                            style={{
                              width: `${Math.min((ccData.rating / ccData.highestRating) * 100, 100)}%`,
                            }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-[#6b7280] mt-1">
                          <span>0</span>
                          <span>Peak: {ccData.highestRating}</span>
                        </div>
                      </div>
                    )}
                    {/* Star tier progress (1★=1000, 2★=1200, 3★=1400, 4★=1600, 5★=1800, 6★=2000, 7★=2500) */}
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-[#9ca3af]">
                          Star Tier Progress
                        </span>
                        <span className="font-bold text-yellow-300">
                          {ccData.stars}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        {[
                          { label: "1★", min: 0, max: 1200 },
                          { label: "2★", min: 1200, max: 1400 },
                          { label: "3★", min: 1400, max: 1600 },
                          { label: "4★", min: 1600, max: 1800 },
                          { label: "5★", min: 1800, max: 2000 },
                          { label: "6★", min: 2000, max: 2500 },
                          { label: "7★", min: 2500, max: 3000 },
                        ].map((tier, i) => {
                          const reached = (ccData.rating || 0) >= tier.min;
                          return (
                            <div key={i} className="flex-1 text-center">
                              <div
                                className={`h-2 rounded-sm ${reached ? "bg-amber-400" : "bg-white/10"}`}
                              />
                              <p className="text-[9px] text-[#6b7280] mt-1">
                                {tier.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <a
                    href={`https://www.codechef.com/users/${ccUser}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-5 text-sm text-amber-400 hover:text-amber-300 font-medium transition"
                  >
                    View full contest history on CodeChef →
                  </a>
                </motion.div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Spinner({ color = "border-[#6366f1]" }) {
  return (
    <div className="flex items-center justify-center py-20">
      <div
        className={`w-10 h-10 border-2 ${color} border-t-transparent rounded-full animate-spin`}
      />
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

function capitalize(str) {
  return String(str).replace(/\b\w/g, (c) => c.toUpperCase());
}
