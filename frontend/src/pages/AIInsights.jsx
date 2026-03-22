import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { aiApi, analyticsApi } from "../services/api";
import InfoTooltip from "../components/ui/InfoTooltip";

const TABS = [
  { id: "overview", label: "📊 Overview" },
  { id: "analyze", label: "🔍 AI Analysis" },
  { id: "roadmap", label: "🗺️ Roadmap" },
  { id: "doubt", label: "💬 Doubt Solver" },
];

const cardCls = "rounded-2xl border border-white/10 bg-[#0d1117] p-5 shadow-sm";

export default function AIInsights() {
  const [activeTab, setActiveTab] = useState(0);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .getOverview()
      .then((r) => setAnalytics(r?.data?.data || null))
      .catch(() => setAnalytics(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Analytics & AI Insights
        </h1>
        <p className="text-sm text-[#6b7280] mt-1">
          AI-powered analysis to accelerate your coding growth.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(i)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              activeTab === i
                ? "bg-[#6366f1] text-white shadow-[0_4px_15px_rgba(99,102,241,0.3)]"
                : "bg-white/5 border border-white/10 text-[#9ca3af] hover:text-white hover:bg-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 0 && (
        <OverviewTab analytics={analytics} loading={loading} />
      )}
      {activeTab === 1 && <AnalyzeTab />}
      {activeTab === 2 && <RoadmapTab />}
      {activeTab === 3 && <DoubtTab />}
    </div>
  );
}

function OverviewTab({ analytics, loading }) {
  if (loading)
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
      </div>
    );

  const diff = analytics?.difficulty;
  const topics = analytics?.topics || [];
  const velocity = analytics?.velocity || [];
  const dailyVel = analytics?.dailyVelocity ?? null;
  const readiness = analytics?.readiness;
  const cfPrediction = analytics?.cfPrediction;
  const lcPrediction = analytics?.lcPrediction;

  const trendColor = (trend) =>
    trend === "improving"
      ? "text-green-400"
      : trend === "declining"
        ? "text-red-400"
        : "text-[#6b7280]";

  return (
    <div className="space-y-5">
      {/* Top row: Readiness + Streak */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className={`${cardCls} text-center`}>
          <p className="text-[#6b7280] text-xs uppercase tracking-wide mb-2 flex items-center justify-center">
            Interview Readiness
            <InfoTooltip text="Score out of 100 combining: problems solved (×40), hard problems (×30), daily streak (×15), and topic coverage (×15). If Codeforces is linked, weights shift to include CF rating. 70+ = ready for interviews." />
          </p>
          <p className="text-4xl font-extrabold text-[#6366f1]">
            {readiness?.score ?? "—"}
            <span className="text-xl text-[#6b7280]">/100</span>
          </p>
          <p className="text-sm mt-1">
            {readiness?.level || "Connect platforms"}
          </p>
        </div>
        <div className={`${cardCls} text-center`}>
          <p className="text-[#6b7280] text-xs uppercase tracking-wide mb-2 flex items-center justify-center">
            Coding Streak
            <InfoTooltip text="Consecutive days with at least one accepted submission. Shown per platform — LC (LeetCode) and CF (Codeforces). Combined = best of both." />
          </p>
          <p className="text-4xl font-extrabold text-orange-400">
            {analytics?.streak?.current ?? 0}
            <span className="text-xl text-[#6b7280]"> days</span>
          </p>
          <p className="text-sm text-[#6b7280] mt-1">
            Longest: {analytics?.streak?.longest ?? 0} days
          </p>
          {/* Per-platform streak pills */}
          <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
            {analytics?.streak?.lc > 0 && (
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-300">
                🟡 LC {analytics.streak.lc}d
              </span>
            )}
            {analytics?.streak?.cf > 0 && (
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300">
                🔵 CF {analytics.streak.cf}d
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Predicted Ratings — one card per platform */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className={`${cardCls} text-center`}>
          <p className="text-[#6b7280] text-xs uppercase tracking-wide mb-1 flex items-center justify-center">
            CF Predicted Rating
            <InfoTooltip text="Predicted Codeforces rating range for your next contest, based on your last 5 contest performance trend. The range shows the low and high estimate." />
          </p>
          <p className="text-3xl font-extrabold text-blue-400">
            {cfPrediction?.range
              ? `${cfPrediction.range[0]}–${cfPrediction.range[1]}`
              : "—"}
          </p>
          <p className="text-xs text-[#6b7280] mt-0.5">
            Current: {cfPrediction?.last ?? "—"}
          </p>
          <p className={`text-sm mt-1 ${trendColor(cfPrediction?.trend)}`}>
            {cfPrediction?.trend || "No CF contest data"}
          </p>
        </div>
        <div className={`${cardCls} text-center`}>
          <p className="text-[#6b7280] text-xs uppercase tracking-wide mb-1 flex items-center justify-center">
            LC Predicted Rating
            <InfoTooltip text="Predicted LeetCode contest rating range for your next contest, based on your last 5 contest performance trend. LeetCode ratings start at 1500 and change relative to other contestants." />
          </p>
          <p className="text-3xl font-extrabold text-yellow-400">
            {lcPrediction?.range
              ? `${lcPrediction.range[0]}–${lcPrediction.range[1]}`
              : "—"}
          </p>
          <p className="text-xs text-[#6b7280] mt-0.5">
            Current: {lcPrediction?.last ?? "—"}
          </p>
          <p className={`text-sm mt-1 ${trendColor(lcPrediction?.trend)}`}>
            {lcPrediction?.trend || "No LC contest data"}
          </p>
        </div>
      </div>

      {/* Difficulty */}
      {diff?.total > 0 && (
        <div className={cardCls}>
          <h3 className="font-semibold mb-4">Difficulty Distribution</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              {
                label: "Easy",
                count: diff.easySolved,
                pct: diff.easy,
                color: "bg-green-500",
              },
              {
                label: "Medium",
                count: diff.mediumSolved,
                pct: diff.medium,
                color: "bg-yellow-500",
              },
              {
                label: "Hard",
                count: diff.hardSolved,
                pct: diff.hard,
                color: "bg-red-500",
              },
            ].map((d) => (
              <div
                key={d.label}
                className="rounded-xl border border-white/8 bg-white/[0.02] p-4"
              >
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">{d.label}</span>
                  <span className="text-[#6b7280]">{d.count} solved</span>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${d.color}`}
                    style={{ width: `${d.pct}%` }}
                  />
                </div>
                <p className="text-xs text-[#6b7280] mt-1">{d.pct}%</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Topic Mastery Radar */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className={cardCls}>
          <h3 className="font-semibold mb-4 flex items-center">
            Topic Mastery Radar
            <InfoTooltip
              text={`Topic mastery is tiered by problems solved:\n\n 1–5  problems → 20% (Beginner)\n 6–15 problems → 40% (Learning)\n16–30 problems → 60% (Practicing)\n31–60 problems → 80% (Proficient)\n 60+  problems → 100% (Expert)\n\nThe radar shows how deeply you have practiced each DSA topic.`}
            />
          </h3>
          {topics.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart
                data={topics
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
                    background: "#0d1117",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 8,
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-sm text-[#6b7280]">
              Sync platforms to see topic mastery
            </div>
          )}
        </div>

        {/* Weekly velocity bar */}
        <div className={cardCls}>
          <h3 className="font-semibold mb-1 flex items-center">
            Weekly Solving Velocity
            <InfoTooltip text="How many submissions you made per week over the last 8 weeks. Tooltip shows active days = days where you actually submitted something. Higher bars = more consistent practice." />
          </h3>
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-[#6b7280]">
              Bars = total submissions · tooltip shows active days
            </p>
            {dailyVel !== null && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                <span className="text-xs font-semibold text-indigo-300">
                  {dailyVel} avg / active day
                </span>
                <InfoTooltip
                  text={`Average submissions per active day over the last 30 days.\n\nActive day = a day where you solved at least one problem.\n\nThis reflects your real solving intensity, not just daily averages.`}
                />
              </div>
            )}
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={
                velocity.length
                  ? velocity
                  : Array.from({ length: 8 }, (_, i) => ({
                      label: `W${i + 1}`,
                      count: 0,
                      activeDays: 0,
                    }))
              }
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
              />
              <XAxis dataKey="label" stroke="#6b7280" tick={{ fontSize: 12 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: "#0d1117",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                }}
                formatter={(value, name, props) => [
                  `${value} submissions (${props.payload.activeDays ?? 0} active days)`,
                  "Velocity",
                ]}
              />
              <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Topic Mastery Progress Bars */}
      {topics.length > 0 && (
        <div className={cardCls}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center">
              Topic Breakdown
              <InfoTooltip
                text={`Mastery tiers by problems solved:\n\n 1–5  → 20% Beginner\n 6–15 → 40% Learning\n16–30 → 60% Practicing\n31–60 → 80% Proficient\n 60+  → 100% Expert\n\nRed border = weak area (< 40%). Focus these topics to improve your readiness score.`}
              />
            </h3>
            <div className="flex items-center gap-3 text-xs text-[#6b7280]">
              <span className="flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-green-500" />{" "}
                Strong ≥70
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-yellow-500" />{" "}
                Mid 40–69
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-red-500" />{" "}
                Weak &lt;40
              </span>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {topics.map((t) => {
              const barColor =
                t.mastery >= 70
                  ? "#22c55e"
                  : t.mastery >= 40
                    ? "#f59e0b"
                    : "#ef4444";
              const isWeak = t.mastery < 40;
              return (
                <div
                  key={t.topic}
                  className={`rounded-xl border p-3.5 transition ${isWeak ? "border-red-500/30 bg-red-500/[0.04]" : "border-white/8 bg-white/[0.02]"}`}
                >
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium capitalize flex items-center gap-1.5">
                      {isWeak && (
                        <span className="text-red-400 text-[10px]">⚠</span>
                      )}
                      {t.topic.replace(/-/g, " ")}
                    </span>
                    <span className="text-[#6b7280]">{t.count} solved</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${t.mastery}%`, background: barColor }}
                    />
                  </div>
                  <p className="text-xs mt-1" style={{ color: barColor }}>
                    {t.mastery}% mastery
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function AnalyzeTab() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [form, setForm] = useState({
    totalSolved: "",
    contestCount: "",
    rating: "",
  });

  const run = async () => {
    setLoading(true);
    try {
      const res = await aiApi.analyzeProfile({
        totalSolved: Number(form.totalSolved) || 300,
        easySolved: Math.round((Number(form.totalSolved) || 300) * 0.4),
        mediumSolved: Math.round((Number(form.totalSolved) || 300) * 0.45),
        hardSolved: Math.round((Number(form.totalSolved) || 300) * 0.15),
        rating: Number(form.rating) || 1500,
        contestCount: Number(form.contestCount) || 20,
        recentTrend: "improving",
      });
      setResult(res?.data?.analysis || "No analysis returned.");
    } catch {
      setResult("Failed to generate analysis. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className={cardCls}>
        <h3 className="font-semibold mb-4">Profile Data</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { key: "totalSolved", placeholder: "Total Solved (e.g. 300)" },
            { key: "contestCount", placeholder: "Contest Count (e.g. 25)" },
            { key: "rating", placeholder: "Current Rating (e.g. 1500)" },
          ].map((f) => (
            <input
              key={f.key}
              value={form[f.key]}
              onChange={(e) =>
                setForm((p) => ({ ...p, [f.key]: e.target.value }))
              }
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:border-[#6366f1]/50 outline-none transition"
              placeholder={f.placeholder}
            />
          ))}
        </div>
        <button
          onClick={run}
          disabled={loading}
          className="mt-4 rounded-xl bg-[#6366f1] hover:bg-[#5458e8] px-5 py-2.5 font-semibold text-sm transition disabled:opacity-60"
        >
          {loading ? "Analyzing with Gemini AI..." : "🤖 Run AI Analysis"}
        </button>
      </div>
      {!!result && <OutputCard title="AI Analysis" text={result} />}
    </div>
  );
}

function RoadmapTab() {
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState("");
  const [form, setForm] = useState({ company: "", rating: "", hours: "" });

  const generate = async () => {
    setLoading(true);
    try {
      const res = await aiApi.generateRoadmap(form);
      setRoadmap(res?.data?.roadmap || "No roadmap returned.");
    } catch {
      setRoadmap("Failed to generate roadmap.");
    } finally {
      setLoading(false);
    }
  };

  const defaultTimeline = [
    { week: "Week 1–2", task: "Arrays, Strings, Hashing fundamentals" },
    { week: "Week 3–4", task: "Binary Search, Sliding Window, Prefix Sum" },
    { week: "Week 5–6", task: "Trees, Graph BFS/DFS, shortest paths" },
    { week: "Week 7–8", task: "DP patterns + contest simulations" },
  ];

  return (
    <div className="space-y-4">
      <div className={cardCls}>
        <h3 className="font-semibold mb-4">Generate AI Roadmap</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { key: "company", placeholder: "Target company (e.g. Google)" },
            { key: "rating", placeholder: "Target rating (e.g. 1800)" },
            { key: "hours", placeholder: "Hours/day (e.g. 3)" },
          ].map((f) => (
            <input
              key={f.key}
              value={form[f.key]}
              onChange={(e) =>
                setForm((p) => ({ ...p, [f.key]: e.target.value }))
              }
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:border-[#6366f1]/50 outline-none transition"
              placeholder={f.placeholder}
            />
          ))}
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="mt-4 rounded-xl bg-[#6366f1] hover:bg-[#5458e8] px-5 py-2.5 font-semibold text-sm transition disabled:opacity-60"
        >
          {loading ? "Generating..." : "🗺️ Generate Roadmap"}
        </button>
      </div>

      {roadmap ? (
        <OutputCard title="AI Roadmap" text={roadmap} />
      ) : (
        <div className={cardCls}>
          <h3 className="font-semibold mb-3">Default 8-Week Roadmap</h3>
          <div className="space-y-3">
            {defaultTimeline.map((t, i) => (
              <div key={t.week} className="flex gap-3 items-start bg-[#1e2d42]/50 border-l-4 border-[#6366f1] rounded-lg p-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#6366f1] border border-[#a5b4fc] flex items-center justify-center text-xs font-bold text-white">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="text-base font-bold text-[#60a5fa] mb-1">{t.week}</p>
                  <p className="text-sm text-[#d1d5db]">{t.task}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DoubtTab() {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const res = await aiApi.solveDoubt({ question: q });
      setAnswer(res?.data?.answer || "No answer returned.");
    } catch {
      setAnswer("Failed to fetch answer. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className={cardCls}>
        <h3 className="font-semibold mb-4">Ask Gemini AI</h3>
        <textarea
          rows={4}
          className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:border-[#6366f1]/50 outline-none transition resize-none"
          placeholder="Ask your coding doubt... e.g. 'How do I approach graph problems?'"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button
          onClick={ask}
          disabled={loading || !q.trim()}
          className="mt-3 rounded-xl bg-[#6366f1] hover:bg-[#5458e8] px-5 py-2.5 font-semibold text-sm transition disabled:opacity-60"
        >
          {loading ? "Asking Gemini..." : "💬 Ask AI"}
        </button>
      </div>
      {!!answer && <OutputCard title="AI Answer" text={answer} />}
    </div>
  );
}

function OutputCard({ title, text }) {
  const cleanAndFormatText = (str) => {
    // Remove markdown bold asterisks and return components
    const parts = str.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-bold text-yellow-300">{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const formatAnalysis = (content) => {
    if (!content) return null;
    
    // Split by numbered sections
    const sections = content.split(/\n(?=\d\))/);
    
    return (
      <div className="space-y-3">
        {sections.map((section, i) => {
          const lines = section.trim().split('\n').filter(l => l.trim());
          if (!lines.length) return null;
          
          const title = lines[0];
          const items = lines.slice(1);
          
          return (
            <div key={i} className="bg-[#1e2d42] border border-[#6366f1]/40 rounded-lg p-4 hover:border-[#6366f1]/70 transition">
              <h4 className="font-semibold text-[#60a5fa] mb-3 text-base">{cleanAndFormatText(title)}</h4>
              {items.length > 0 && (
                <ul className="space-y-2 text-sm">
                  {items.map((item, j) => (
                    <li key={j} className="flex gap-3">
                      <span className="text-[#10b981] font-bold flex-shrink-0 text-lg">✓</span>
                      <span className="text-[#e0e7ff]">{cleanAndFormatText(item.trim())}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${cardCls} border-2 border-[#6366f1]/50 bg-[#141b2e]`}
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">✨</span>
        <h4 className="font-semibold text-lg text-[#60a5fa]">{title}</h4>
      </div>
      {typeof text === 'string' ? formatAnalysis(text) : <p className="text-[#e0e7ff]">{text}</p>}
    </motion.div>
  );
}
