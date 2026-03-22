import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
} from "recharts";
import {
  statsApi,
  leaderboardApi,
  platformApi,
  analyticsApi,
} from "../services/api";
import ConnectPlatformModal from "../components/ui/ConnectPlatformModal";
import PlatformStatsModal from "../components/ui/PlatformStatsModal";
import InfoTooltip from "../components/ui/InfoTooltip";
import SkillPredictionCard from "../components/SkillPredictionCard";
import ActivityHeatmap from "../components/ActivityHeatmap";

const difficultyColors = ["#22c55e", "#f59e0b", "#ef4444"];

const cardCls = "rounded-2xl border border-white/10 bg-[#0d1117] p-5 shadow-sm";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const displayName = user.name || "User";
  const initial = displayName.charAt(0).toUpperCase();

  const [overview, setOverview] = useState({});
  const [rankData, setRankData] = useState(null);
  const [platforms, setPlatforms] = useState({});
  const [leaders, setLeaders] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [heatmapValues, setHeatmapValues] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null); // { date, lc, cf, count }
  const [connectOpen, setConnectOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState("leetcode");
  const [connecting, setConnecting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState("");

  // Platform stats modal
  const [statsModal, setStatsModal] = useState({ open: false, platform: null });
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [modalStats, setModalStats] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [ov, rank, p, lb, an, hm] = await Promise.all([
        statsApi.getOverview(),
        leaderboardApi.getMyRank(),
        platformApi.getMyPlatforms(),
        leaderboardApi.getGlobal(""),
        analyticsApi.getOverview().catch(() => null),
        analyticsApi.getHeatmap().catch(() => null),
      ]);
      setOverview(ov?.data?.data || {});
      setRankData(rank?.data?.data || null);
      setPlatforms(p?.data?.platforms || {});
      setLeaders(lb?.data?.data?.slice(0, 5) || []);
      setAnalytics(an?.data?.data || null);
      setHeatmapValues(hm?.data?.data || []);
    } catch {
      setOverview({});
      setRankData(null);
      setPlatforms({});
      setLeaders([]);
      setLoadError("Failed to load dashboard data. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setRefreshMsg("");
      const r = await statsApi.refresh();
      const synced = Object.entries(r?.data?.data || {})
        .filter(([k, v]) => v?.synced)
        .map(([k]) => k);
      setRefreshMsg(
        synced.length
          ? `✓ Synced: ${synced.join(", ")}`
          : "Nothing synced — link platforms first.",
      );
      await fetchAll();
    } catch {
      setRefreshMsg("Sync failed. Try again.");
    } finally {
      setRefreshing(false);
      setTimeout(() => setRefreshMsg(""), 4000);
    }
  };

  const openPlatformStats = async (platformKey) => {
    setStatsModal({ open: true, platform: platformKey });
    setModalLoading(true);
    setModalError("");
    setModalStats(null);
    try {
      const r = await statsApi.getOverview();
      const pData = r?.data?.data?.[platformKey];
      if (!pData?.linked) {
        setModalError(`${platformKey} is not linked yet.`);
      } else if (!pData?.stats) {
        setModalError("No stats saved yet. Use Sync Stats to fetch data.");
      } else {
        setModalStats(pData.stats);
      }
    } catch {
      setModalError("Unable to fetch platform statistics.");
    } finally {
      setModalLoading(false);
    }
  };

  const lc = overview?.leetcode?.stats ?? {};
  const cf = overview?.codeforces?.stats ?? {};
  const cc = overview?.codechef?.stats ?? {};

  // Stale-data detection: if LC data is older than 24 hours, show sync prompt
  const lcAge = lc.lastUpdated
    ? Math.floor((Date.now() - new Date(lc.lastUpdated).getTime()) / 3600000)
    : null;
  const isStale = lcAge !== null && lcAge >= 24;

  const linkedCount = ["leetcode", "codeforces", "codechef"].filter(
    (k) => !!platforms?.[k],
  ).length;

  const difficulty = useMemo(
    () => [
      {
        name: "Easy",
        value: toNum(lc.easySolved ?? lc.easy ?? lc.totalEasy ?? lc.solvedEasy),
      },
      {
        name: "Medium",
        value: toNum(
          lc.mediumSolved ?? lc.medium ?? lc.totalMedium ?? lc.solvedMedium,
        ),
      },
      {
        name: "Hard",
        value: toNum(lc.hardSolved ?? lc.hard ?? lc.totalHard ?? lc.solvedHard),
      },
    ],
    [lc],
  );

  const hasDifficultyData = useMemo(
    () => difficulty.some((d) => d.value > 0),
    [difficulty],
  );

  const platformBars = useMemo(
    () => [
      { name: "LeetCode", solved: Number(lc.totalSolved ?? 0) },
      {
        name: "Codeforces",
        solved: Number(cf.problemsSolved ?? cf.solved ?? 0),
      },
      { name: "CodeChef", solved: Number(cc.solved ?? 0) },
    ],
    [lc, cf, cc],
  );

  // Real rating history from Codeforces — no mock fallback
  const ratingData = useMemo(() => {
    if (Array.isArray(cf.ratingHistory) && cf.ratingHistory.length) {
      return cf.ratingHistory.slice(-20).map((x, i) => ({
        contest: x.contestName ? x.contestName.slice(0, 12) : `C${i + 1}`,
        rating: Number(x.rating ?? 0),
      }));
    }
    return [];
  }, [cf]);

  // Heatmap: padded to fill 365 days (real data from LeetCode calendar)
  const paddedHeatmap = useMemo(() => {
    const map = {};
    heatmapValues.forEach((v) => {
      map[v.date] = v;
    });
    return Array.from({ length: 365 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (364 - i));
      const date = d.toISOString().slice(0, 10);
      return map[date] || { date, count: 0, lc: 0, cf: 0 };
    });
  }, [heatmapValues]);

  const openConnect = (platformKey) => {
    setSelectedPlatform(platformKey);
    setConnectOpen(true);
  };
  const handleConnect = async (username) => {
    try {
      setConnecting(true);
      await platformApi.linkPlatform({ platform: selectedPlatform, username });
      await fetchAll();
      setConnectOpen(false);
    } finally {
      setConnecting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#6b7280] text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 space-y-6">
        {loadError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {loadError}
          </div>
        )}

        {/* Stale data banner — shown when LC data is > 24h old */}
        {isStale && !refreshing && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2 text-sm text-amber-300">
              <span>⚠️</span>
              <span>
                Heatmap and stats were last synced <strong>{lcAge}h ago</strong>
                . Sync now to see your latest LeetCode activity (including
                Jan/Feb data).
              </span>
            </div>
            <button
              onClick={handleRefresh}
              className="shrink-0 text-xs px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold hover:bg-amber-500/30 transition"
            >
              Sync Now
            </button>
          </motion.div>
        )}

        {/* Profile Banner */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${cardCls} flex flex-col lg:flex-row gap-5 lg:items-center lg:justify-between`}
        >
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-xl font-bold shadow-lg">
              {initial}
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                {displayName}
              </h1>
              <p className="text-[#6b7280] text-sm mt-0.5">
                {user.college || "Building consistency across platforms"}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 items-end">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StreakCard analytics={analytics} lc={lc} cf={cf} />
              <StatCard
                icon="💻"
                label="Total Solved"
                value={lc.totalSolved ?? 0}
                trend={lc.totalSolved ? "LeetCode" : "Not linked"}
                up={!!lc.totalSolved}
                tip="Total number of unique LeetCode problems you have solved (Easy + Medium + Hard combined)."
              />
              <StatCard
                icon="🏆"
                label="Global Rank"
                value={rankData?.rank ? `#${rankData.rank}` : "—"}
                tip="Your rank on the AlgoPulse leaderboard among all users, scored by solved count and streak."
              />
              <StatCard
                icon="🎯"
                label="Readiness"
                value={
                  analytics?.readiness?.score != null
                    ? `${analytics.readiness.score}/100`
                    : "—"
                }
                trend={analytics?.readiness?.level || ""}
                up={analytics?.readiness?.score >= 70}
                tip="Interview readiness out of 100. Combines problems solved, hard count, streak, topic coverage, and Codeforces rating (if linked). 70+ = interview ready."
              />
            </div>
            <div className="flex items-center gap-2">
              {refreshMsg && (
                <span
                  className={`text-xs px-2.5 py-1 rounded-full ${refreshMsg.startsWith("✓") ? "text-green-400 bg-green-400/10" : "text-red-400 bg-red-400/10"}`}
                >
                  {refreshMsg}
                </span>
              )}
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                title="Sync all linked platforms"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6366f1]/20 border border-[#6366f1]/30 text-[#a5b4fc] text-xs font-medium hover:bg-[#6366f1]/30 transition disabled:opacity-50"
              >
                {refreshing ? (
                  <>
                    <span className="w-3 h-3 border border-[#a5b4fc] border-t-transparent rounded-full animate-spin inline-block" />{" "}
                    Syncing…
                  </>
                ) : (
                  <>🔄 Sync Stats</>
                )}
              </button>
            </div>
          </div>
        </motion.section>

        {/* Platform Setup */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className={cardCls}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Platform Connections</h2>
            <span className="text-sm text-[#6b7280] bg-white/5 px-2.5 py-1 rounded-full">
              {linkedCount}/3 connected
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/8 overflow-hidden mb-5">
            <div
              className="h-full bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] transition-all duration-700"
              style={{ width: `${(linkedCount / 3) * 100}%` }}
            />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { k: "leetcode", n: "LeetCode", accent: "text-yellow-400" },
              { k: "codeforces", n: "Codeforces", accent: "text-blue-400" },
              { k: "codechef", n: "CodeChef", accent: "text-amber-500" },
            ].map((p) => (
              <div
                key={p.k}
                className="rounded-xl border border-white/8 bg-white/[0.02] p-4"
              >
                <p className={`font-semibold text-sm ${p.accent}`}>{p.n}</p>
                {platforms?.[p.k] ? (
                  <div className="mt-2 space-y-2">
                    <p className="text-xs text-[#6b7280]">@{platforms[p.k]}</p>
                    <p className="text-xs text-green-400">✓ Connected</p>
                    <button
                      onClick={() => openPlatformStats(p.k)}
                      title={`View ${p.n} stats`}
                      className="w-full px-2 py-1 rounded-lg border border-white/8 bg-white/[0.03] text-xs text-[#9ca3af] hover:text-white hover:border-white/20 transition"
                    >
                      View Stats →
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => openConnect(p.k)}
                    className="mt-3 px-3 py-1.5 rounded-lg bg-[#6366f1] hover:bg-[#5458e8] text-xs font-semibold text-white transition"
                  >
                    Connect
                  </button>
                )}
              </div>
            ))}
          </div>
        </motion.section>

        {/* Heatmap — full width */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={cardCls}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold flex items-center">
                Coding Activity
                <InfoTooltip text="Daily submission heatmap combining LeetCode and Codeforces activity. Darker = more submissions. Click a cell to see the per-platform breakdown. Sync your data to show the latest activity." />
              </h3>
              <p className="text-xs text-[#6b7280] mt-0.5">
                LeetCode + Codeforces combined · click a day for details
                {lcAge !== null && (
                  <span
                    className={`ml-2 ${lcAge >= 24 ? "text-amber-400" : "text-green-500"}`}
                  >
                    · synced {lcAge < 1 ? "just now" : `${lcAge}h ago`}
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#6b7280]">
              <span>Less</span>
              {["#e2e8f0", "#166534", "#16a34a", "#22c55e", "#4ade80"].map(
                (dc, i) => {
                  const lc = [
                    "rgba(0,0,0,0.08)",
                    "#166534",
                    "#16a34a",
                    "#22c55e",
                    "#4ade80",
                  ][i];
                  const isDark =
                    document.documentElement.classList.contains("dark");
                  return (
                    <span
                      key={i}
                      className="inline-block w-3 h-3 rounded-sm"
                      style={{ background: isDark ? dc : lc }}
                    />
                  );
                },
              )}
              <span>More</span>
            </div>
          </div>
          <div className="overflow-x-auto pb-2">
            <ActivityHeatmap
              values={paddedHeatmap}
              onDayClick={(v) => {
                if (!v) return;
                setSelectedDay((prev) => (prev?.date === v.date ? null : v));
              }}
            />
          </div>

          {/* Day detail panel — shown on click */}
          <AnimatePresence>
            {selectedDay && (
              <motion.div
                key="day-detail"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📅</span>
                    <span className="font-semibold text-sm">
                      {selectedDay.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    {selectedDay.count > 0 ? (
                      <>
                        <span className="text-[#6b7280]">Total:</span>
                        <span className="font-bold text-white">
                          {selectedDay.count} submissions
                        </span>
                        {selectedDay.lc > 0 && (
                          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-xs font-semibold">
                            🟡 LeetCode · {selectedDay.lc}
                          </span>
                        )}
                        {selectedDay.cf > 0 && (
                          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold">
                            🔵 Codeforces · {selectedDay.cf}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-[#6b7280]">
                        No activity on this day
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedDay(null)}
                    className="ml-auto text-[#6b7280] hover:text-white text-xs transition"
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Charts: 3 columns */}
        <div className="grid lg:grid-cols-3 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className={cardCls}
          >
            <h3 className="font-semibold mb-4">Difficulty Distribution</h3>
            {hasDifficultyData ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={difficulty}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={3}
                    minAngle={6}
                  >
                    {difficulty.map((_, i) => (
                      <Cell key={i} fill={difficultyColors[i]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--bg-card-2)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      color: "var(--text-primary)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[240px] rounded-xl border border-white/8 bg-white/[0.02] flex items-center justify-center text-sm text-[#6b7280]">
                Connect LeetCode to see difficulty data
              </div>
            )}
          </motion.div>

          {/* Contest Rating — CF / LC toggle */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            className={`${cardCls} lg:col-span-2`}
          >
            <ContestRatingCard
              cf={cf}
              lc={lc}
              cc={cc}
              ratingData={ratingData}
            />
          </motion.div>
        </div>

        {/* Topic Mastery + Readiness */}
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Topic Mastery Radar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className={cardCls}
          >
            <h3 className="font-semibold mb-4">Topic Mastery</h3>
            {analytics?.topics?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart
                  data={analytics.topics
                    .slice(0, 8)
                    .map((t) => ({ topic: t.topic, mastery: t.mastery }))}
                >
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis
                    dataKey="topic"
                    tick={{ fill: "#6b7280", fontSize: 11 }}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="mastery"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--bg-card-2)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      color: "var(--text-primary)",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[260px] flex items-center justify-center text-sm text-[#6b7280]">
                No topic data yet. Sync your platforms to analyze topics.
              </div>
            )}
          </motion.div>

          {/* Interview Readiness Score */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={cardCls}
          >
            <h3 className="font-semibold mb-4 flex items-center">
              Interview Readiness
              <InfoTooltip text="Composite score out of 100. Components: Total Solved (×40), Hard Problems (×30), Streak (×15), Topic Coverage (×15). If Codeforces is linked, weights adjust to include CF rating. Green ≥70, Yellow 40–69, Purple <40." />
            </h3>
            {analytics?.readiness ? (
              <div className="flex flex-col items-center justify-center gap-5 h-[260px]">
                {/* Circular score */}
                <div className="relative">
                  <svg width={160} height={160} viewBox="0 0 160 160">
                    <circle
                      cx={80}
                      cy={80}
                      r={66}
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth={14}
                    />
                    <circle
                      cx={80}
                      cy={80}
                      r={66}
                      fill="none"
                      stroke={
                        analytics.readiness.score >= 70
                          ? "#22c55e"
                          : analytics.readiness.score >= 40
                            ? "#f59e0b"
                            : "#6366f1"
                      }
                      strokeWidth={14}
                      strokeLinecap="round"
                      strokeDasharray={`${(analytics.readiness.score / 100) * 414.69} 414.69`}
                      strokeDashoffset={103.67}
                      style={{ transition: "stroke-dasharray 1s ease" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-extrabold">
                      {analytics.readiness.score}
                    </span>
                    <span className="text-xs text-[#6b7280]">/ 100</span>
                  </div>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-lg">
                    {analytics.readiness.level}
                  </p>
                  {analytics.prediction?.predicted && (
                    <p className="text-sm text-[#6b7280] mt-1">
                      Predicted rating: {analytics.prediction.range[0]}–
                      {analytics.prediction.range[1]}
                      <span
                        className={`ml-2 text-xs ${analytics.prediction.trend === "improving" ? "text-green-400" : analytics.prediction.trend === "declining" ? "text-red-400" : "text-[#6b7280]"}`}
                      >
                        {analytics.prediction.trend === "improving"
                          ? "↑"
                          : analytics.prediction.trend === "declining"
                            ? "↓"
                            : "→"}{" "}
                        {analytics.prediction.trend}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-[260px] flex items-center justify-center text-sm text-[#6b7280]">
                Connect platforms to calculate readiness score
              </div>
            )}
          </motion.div>
        </div>

        {/* Skill Prediction AI */}
        <SkillPredictionCard />

        {/* Leaderboard */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className={cardCls}
        >
          <h3 className="font-semibold mb-4 flex items-center">
            Top Leaderboard
            <InfoTooltip
              text={`Users ranked by score:\n\nEasy × 1, Medium × 3, Hard × 5\nCodeforces rating × 0.1\nCodeChef rating × 0.1\n\nSolving harder problems and competing on CF/CC earns you a higher rank.`}
            />
          </h3>
          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.03] text-[#6b7280]">
                <tr>
                  <th className="text-left py-3 px-4 font-medium">Rank</th>
                  <th className="text-left py-3 px-4 font-medium">User</th>
                  <th className="text-left py-3 px-4 font-medium flex items-center">
                    Score{" "}
                    <InfoTooltip
                      text={`Leaderboard score = weighted competitive programming strength:\n\nEasy problems × 1\nMedium problems × 3\nHard problems × 5\nCodeforces rating × 0.1\nCodeChef rating × 0.1\n\nFocus on hard problems and high contest ratings to rank up.`}
                    />
                  </th>
                  <th className="text-left py-3 px-4 font-medium">Solved</th>
                  <th className="text-left py-3 px-4 font-medium">Streak</th>
                </tr>
              </thead>
              <tbody>
                {leaders.map((u, i) => (
                  <tr
                    key={u._id || i}
                    className="border-t border-white/5 hover:bg-white/[0.03] transition"
                  >
                    <td className="py-3 px-4">
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                    </td>
                    <td className="py-3 px-4 font-medium">
                      {u.name || u.username || "User"}
                    </td>
                    <td className="py-3 px-4">{u.score ?? 0}</td>
                    <td className="py-3 px-4">{u.totalSolved ?? 0}</td>
                    <td className="py-3 px-4">{u.streak ?? 0}</td>
                  </tr>
                ))}
                {!leaders.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-[#6b7280] text-sm"
                    >
                      No leaderboard data yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.section>
      </div>

      <ConnectPlatformModal
        open={connectOpen}
        platform={selectedPlatform}
        loading={connecting}
        onClose={() => setConnectOpen(false)}
        onSubmit={handleConnect}
      />

      <PlatformStatsModal
        open={statsModal.open}
        platform={statsModal.platform}
        stats={modalStats}
        loading={modalLoading}
        error={modalError}
        onClose={() => setStatsModal({ open: false, platform: null })}
      />
    </>
  );
}

/** Per-platform streak breakdown card */
function StreakCard({ analytics, lc, cf }) {
  const lcStreak = analytics?.streak?.lc ?? lc?.streak ?? 0;
  const cfStreak = analytics?.streak?.cf ?? cf?.currentStreak ?? 0;
  const best = Math.max(lcStreak, cfStreak);
  const hasData = best > 0;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-3"
    >
      <p className="text-[#6b7280] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
        <span>🔥</span>Coding Streak
        <InfoTooltip text="Consecutive days with at least one accepted submission per platform. Missing a day resets that platform's streak to 0." />
      </p>
      <p className="font-bold text-lg mt-1.5">
        {hasData ? `${best} days` : "—"}
      </p>
      {/* Per-platform pills */}
      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
        {lcStreak > 0 && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-300">
            🟡 LC {lcStreak}d
          </span>
        )}
        {cfStreak > 0 && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300">
            🔵 CF {cfStreak}d
          </span>
        )}
        {!hasData && (
          <span className="text-[10px] text-[#6b7280]">No streak data yet</span>
        )}
      </div>
    </motion.div>
  );
}

function StatCard({ icon, label, value, trend, up, tip }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-3"
    >
      <p className="text-[#6b7280] text-[11px] uppercase tracking-wider flex items-center gap-1.5">
        <span>{icon}</span>
        {label}
        {tip && <InfoTooltip text={tip} />}
      </p>
      <p className="font-bold text-lg mt-1.5">{value}</p>
      {trend && (
        <p className={`text-xs mt-1 ${up ? "text-green-400" : "text-red-400"}`}>
          {up ? "↑" : "↓"} {trend}
        </p>
      )}
    </motion.div>
  );
}

function ContestRatingCard({ cf, lc, cc, ratingData }) {
  const [tab, setTab] = useState("cf");

  const lcHasData = lc?.contestRating > 0;
  const cfHasData = ratingData.length > 0;
  const ccHasData = cc?.rating > 0;

  // CodeChef star tier
  const ccRating = Number(cc?.rating || 0);
  const ccPeak = Number(cc?.highestRating || 0);
  const ccStarMax = 2500;
  const ccPct = Math.min(Math.round((ccRating / ccStarMax) * 100), 100);
  const ccTier =
    ccRating >= 2500
      ? "7★"
      : ccRating >= 2000
        ? "6★"
        : ccRating >= 1800
          ? "5★"
          : ccRating >= 1600
            ? "4★"
            : ccRating >= 1400
              ? "3★"
              : ccRating >= 1200
                ? "2★"
                : "1★";

  return (
    <div>
      {/* Header + toggle */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Contest Rating</h3>
        <div className="flex rounded-lg border border-white/10 overflow-hidden text-xs font-semibold">
          <button
            onClick={() => setTab("cf")}
            className={`px-3 py-1.5 transition ${tab === "cf" ? "bg-blue-500/20 text-blue-300" : "text-[#6b7280] hover:text-white"}`}
          >
            🔵 Codeforces
          </button>
          <button
            onClick={() => setTab("lc")}
            className={`px-3 py-1.5 border-l border-white/10 transition ${tab === "lc" ? "bg-yellow-500/20 text-yellow-300" : "text-[#6b7280] hover:text-white"}`}
          >
            🟡 LeetCode
          </button>
          <button
            onClick={() => setTab("cc")}
            className={`px-3 py-1.5 border-l border-white/10 transition ${tab === "cc" ? "bg-amber-500/20 text-amber-300" : "text-[#6b7280] hover:text-white"}`}
          >
            🟠 CodeChef
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === "cf" && (
          <motion.div
            key="cf"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.15 }}
          >
            {cfHasData ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-2xl font-extrabold text-blue-400">
                      {cf.rating || 0}
                    </p>
                    <p className="text-xs text-[#6b7280] capitalize">
                      {cf.rank || "unrated"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#9ca3af]">
                      Peak: {cf.maxRating || "—"}
                    </p>
                    <p className="text-xs text-[#6b7280]">
                      {cf.contestsCount || 0} contests
                    </p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={ratingData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                    />
                    <XAxis
                      dataKey="contest"
                      stroke="#6b7280"
                      tick={{ fontSize: 9 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      stroke="#6b7280"
                      tick={{ fontSize: 10 }}
                      domain={["auto", "auto"]}
                      width={36}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--bg-card-2)",
                        border: "1px solid var(--border)",
                        borderRadius: 8,
                        color: "var(--text-primary)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="rating"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={{ r: 2, fill: "#3b82f6" }}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </>
            ) : (
              <div className="h-[200px] rounded-xl border border-white/8 bg-white/[0.02] flex flex-col items-center justify-center gap-2 text-sm text-[#6b7280]">
                <span className="text-2xl">📈</span>
                <p>Connect Codeforces to see rating history</p>
              </div>
            )}
          </motion.div>
        )}

        {tab === "lc" && (
          <motion.div
            key="lc"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.15 }}
          >
            {lcHasData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-extrabold text-yellow-400">
                      {lc.contestRating}
                    </p>
                    <p className="text-xs text-[#6b7280]">Contest Rating</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#9ca3af]">
                      #{(lc.contestRanking || 0).toLocaleString()}
                    </p>
                    <p className="text-xs text-[#6b7280]">Global Rank</p>
                  </div>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] divide-y divide-white/5">
                  <div className="flex justify-between px-3 py-2.5 text-sm">
                    <span className="text-[#9ca3af]">Contests Attended</span>
                    <span className="font-semibold text-white">
                      {lc.contestsAttended || 0}
                    </span>
                  </div>
                  {lc.contestTopPct != null && (
                    <div className="flex justify-between px-3 py-2.5 text-sm">
                      <span className="text-[#9ca3af]">Top Percentile</span>
                      <span className="font-semibold text-green-400">
                        Top {Math.round(lc.contestTopPct)}%
                      </span>
                    </div>
                  )}
                  {lc.contestBadge && (
                    <div className="flex justify-between px-3 py-2.5 text-sm">
                      <span className="text-[#9ca3af]">Badge</span>
                      <span className="font-semibold text-yellow-400">
                        🏅 {lc.contestBadge}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-[200px] rounded-xl border border-white/8 bg-white/[0.02] flex flex-col items-center justify-center gap-2 text-sm text-[#6b7280]">
                <span className="text-2xl">🏅</span>
                <p>Attend a LeetCode contest to see rating</p>
              </div>
            )}
          </motion.div>
        )}

        {tab === "cc" && (
          <motion.div
            key="cc"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.15 }}
          >
            {ccHasData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-extrabold text-amber-400">
                      {ccRating}
                    </p>
                    <p className="text-xs text-[#6b7280]">
                      Current Rating · {ccTier} {cc.stars || ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#9ca3af]">
                      Peak: {ccPeak || "—"}
                    </p>
                    <p className="text-xs text-[#6b7280]">
                      {cc.contestsCount || 0} contests
                    </p>
                  </div>
                </div>
                {/* Rating progress bar towards 2500 */}
                <div>
                  <div className="flex justify-between text-xs text-[#6b7280] mb-1">
                    <span>Progress to 7★ (2500)</span>
                    <span>{ccPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${ccPct}%` }}
                    />
                  </div>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] divide-y divide-white/5">
                  {cc.globalRank && (
                    <div className="flex justify-between px-3 py-2.5 text-sm">
                      <span className="text-[#9ca3af]">Global Rank</span>
                      <span className="font-semibold text-white">
                        #{Number(cc.globalRank).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {cc.countryRank && (
                    <div className="flex justify-between px-3 py-2.5 text-sm">
                      <span className="text-[#9ca3af]">Country Rank</span>
                      <span className="font-semibold text-amber-300">
                        #{Number(cc.countryRank).toLocaleString()}
                      </span>
                    </div>
                  )}
                  {cc.stars && (
                    <div className="flex justify-between px-3 py-2.5 text-sm">
                      <span className="text-[#9ca3af]">Stars</span>
                      <span className="font-semibold text-yellow-400">
                        {cc.stars}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-[200px] rounded-xl border border-white/8 bg-white/[0.02] flex flex-col items-center justify-center gap-2 text-sm text-[#6b7280]">
                <span className="text-2xl">🍴</span>
                <p>Connect CodeChef to see rating stats</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const toNum = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
