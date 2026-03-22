import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { analyticsApi } from "../services/api";
import InfoTooltip from "./ui/InfoTooltip";
import PlatformLogo from "./ui/PlatformLogo";

const cardCls = "rounded-2xl border border-white/10 bg-[#0d1117] p-5 shadow-sm";

const TREND_META = {
  improving: {
    label: "Improving",
    color: "text-green-400",
    bg: "bg-green-400/10  border-green-400/20",
    icon: "↑",
    line: "#22c55e",
  },
  stable: {
    label: "Stable",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10 border-yellow-400/20",
    icon: "→",
    line: "#f59e0b",
  },
  declining: {
    label: "Declining",
    color: "text-red-400",
    bg: "bg-red-400/10    border-red-400/20",
    icon: "↓",
    line: "#ef4444",
  },
  not_linked: {
    label: "Not Linked",
    color: "text-gray-500",
    bg: "bg-white/5       border-white/10",
    icon: "—",
    line: "#6b7280",
  },
};

const TABS = [
  {
    key: "lc",
    label: "LeetCode",
    platform: "lc",
    tip: "LeetCode prediction is based on your contest rating and the trend across your last 5 LC contests.\n\nIf no contest history exists, LC practice activity (solved + velocity) drives the forecast.",
  },
  {
    key: "cf",
    label: "Codeforces",
    platform: "cf",
    tip: "Codeforces prediction uses your current CF rating and the average delta across your last 5 rated contests.\n\nFalls back to LC activity trend if CF contest history is missing.",
  },
  {
    key: "cc",
    label: "CodeChef",
    platform: "cc",
    tip: "CodeChef prediction uses your current CC rating.\n\nCodeChef contest history is not stored, so forecast uses LC activity as the growth driver.",
  },
];

function SkillRing({ score }) {
  const r = 48,
    circ = 2 * Math.PI * r;
  const filled = (Math.min(100, Math.max(0, score)) / 100) * circ;
  const color = score >= 70 ? "#22c55e" : score >= 40 ? "#f59e0b" : "#6366f1";
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={112} height={112} viewBox="0 0 112 112">
        <circle
          cx={56}
          cy={56}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={9}
        />
        <circle
          cx={56}
          cy={56}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circ - filled}`}
          strokeDashoffset={circ / 4}
          style={{ transition: "stroke-dasharray 1.2s ease" }}
        />
        <text
          x={56}
          y={53}
          textAnchor="middle"
          fill="white"
          fontSize={20}
          fontWeight="bold"
        >
          {score}
        </text>
        <text x={56} y={67} textAnchor="middle" fill="#6b7280" fontSize={9}>
          /100
        </text>
      </svg>
      <p className="text-[11px] font-semibold" style={{ color }}>
        {score >= 70 ? "Strong" : score >= 40 ? "Intermediate" : "Beginner"}
      </p>
      <p className="text-[10px] text-[#6b7280]">Skill Score</p>
    </div>
  );
}

function ForecastBox({ label, value, colorClass }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2.5 text-center">
      <p className="text-[10px] text-[#6b7280] mb-1">{label}</p>
      <p className={`text-sm font-bold ${colorClass || "text-white"}`}>
        {value ?? "—"}
      </p>
    </div>
  );
}

export default function SkillPredictionCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("lc");

  useEffect(() => {
    analyticsApi
      .getSkillPrediction()
      .then((r) => setData(r?.data?.data || null))
      .catch(() =>
        setError("Could not load skill prediction. Sync your platforms first."),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={cardCls}
      >
        <div className="h-[260px] flex items-center justify-center">
          <span className="w-6 h-6 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
        </div>
      </motion.div>
    );
  }

  if (error || !data) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={cardCls}
      >
        <h3 className="font-semibold mb-3">🤖 Skill Prediction AI</h3>
        <div className="h-[200px] flex items-center justify-center text-sm text-[#6b7280] text-center px-4">
          {error || "Link at least one platform to unlock skill predictions."}
        </div>
      </motion.div>
    );
  }

  const { skillScore, platforms } = data;

  // Active view data
  const activeTabMeta = TABS.find((t) => t.key === activeTab);
  const viewData = platforms[activeTab];
  const isNotLinked =
    !viewData || viewData.trend === "not_linked" || !viewData.currentRating;
  const meta = TREND_META[viewData?.trend] || TREND_META.not_linked;

  const chartData = isNotLinked
    ? []
    : [
        { time: "Now", rating: viewData.currentRating },
        { time: "+3 mo", rating: viewData.predicted3Month },
        { time: "+6 mo", rating: viewData.predicted6Month },
      ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.22 }}
      className={cardCls}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          🤖 Skill Prediction AI
          <InfoTooltip
            text={`Skill Score (0–100) uses all platform data:\n\nTotal Solved (/500) × 30\nHard Problems (/150) × 20\nTopic Coverage × 15\nSolving Velocity × 15\nCF Rating (/2500) × 10\nCC Rating (/2500) × 10\n\nToggle tabs to see per-platform forecasts.`}
          />
        </h3>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${meta.bg} ${meta.color}`}
        >
          {meta.icon} {meta.label}
        </span>
      </div>

      {/* Platform toggle tabs */}
      <div className="flex gap-1 mb-5 p-1 rounded-xl bg-white/[0.03] border border-white/8">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            title={tab.tip}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === tab.key
                ? "bg-[#6366f1] text-white shadow"
                : "text-[#6b7280] hover:text-white"
            }`}
          >
            <PlatformLogo platform={tab.platform} size={14} />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >
          <div className="flex flex-col lg:flex-row gap-5 items-start">
            {/* Left: ring + forecast numbers */}
            <div className="flex flex-col items-center gap-4 lg:w-[200px] shrink-0">
              <SkillRing score={skillScore} />
              {isNotLinked ? (
                <div className="w-full rounded-xl border border-white/8 bg-white/[0.025] px-3 py-4 text-center">
                  <p className="text-xs text-[#6b7280]">
                    {activeTab === "combined"
                      ? "Link at least one platform"
                      : `Link ${activeTabMeta?.label} to unlock`}
                  </p>
                </div>
              ) : (
                <div className="w-full grid grid-cols-1 gap-2">
                  <ForecastBox
                    label="Current Rating"
                    value={viewData.currentRating}
                  />
                  <ForecastBox
                    label="+3 Months"
                    value={viewData.predicted3Month}
                    colorClass={meta.color}
                  />
                  <ForecastBox
                    label="+6 Months"
                    value={viewData.predicted6Month}
                    colorClass={meta.color}
                  />
                  {viewData.delta !== undefined && (
                    <p className="text-[10px] text-center text-[#6b7280] mt-0.5">
                      Avg change/month:&nbsp;
                      <span
                        className={`font-semibold ${viewData.delta >= 0 ? "text-green-400" : "text-red-400"}`}
                      >
                        {viewData.delta >= 0 ? "+" : ""}
                        {viewData.delta} pts
                      </span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right: forecast chart */}
            <div className="flex-1 min-w-0 w-full">
              <p className="text-xs text-[#6b7280] mb-2 flex items-center gap-1.5">
                <PlatformLogo platform={activeTabMeta?.platform} size={13} />
                {activeTabMeta?.label} Rating Forecast
              </p>
              {isNotLinked ? (
                <div className="h-[190px] rounded-xl border border-white/8 bg-white/[0.02] flex items-center justify-center text-sm text-[#6b7280] text-center px-4">
                  No data for {activeTabMeta?.label}.<br />
                  Link this platform to see forecasts.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                    />
                    <XAxis
                      dataKey="time"
                      tick={{ fill: "#6b7280", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#6b7280", fontSize: 10 }}
                      domain={["auto", "auto"]}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--bg-card-2)",
                        border: "1px solid var(--border)",
                        borderRadius: 8,
                        fontSize: 12,
                        color: "var(--text-primary)",
                      }}
                      formatter={(v) => [v, `${activeTabMeta?.label} Rating`]}
                    />
                    <ReferenceLine
                      y={viewData.currentRating}
                      stroke="rgba(255,255,255,0.07)"
                      strokeDasharray="4 4"
                    />
                    <Line
                      type="monotone"
                      dataKey="rating"
                      stroke={meta.line}
                      strokeWidth={2.5}
                      dot={{
                        fill: "#0d1117",
                        stroke: meta.line,
                        strokeWidth: 2,
                        r: 5,
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
              <p className="text-[10px] text-[#6b7280] mt-2 text-center">
                {activeTab === "cc"
                  ? "CodeChef: no contest history stored — growth estimated from LC activity"
                  : `${activeTabMeta?.label}: based on last 5 rated contests · fallback to LC activity`}
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
