/**
 * Architecture.jsx
 * System architecture visualization — shows AlgoPulse's data pipeline.
 * Great for portfolio / recruiter presentation.
 */
import { motion } from "framer-motion";

const LAYERS = [
  {
    label: "Data Sources",
    color: "border-blue-500/30 bg-blue-500/[0.04]",
    accent: "text-blue-400",
    nodes: [
      {
        icon: "🟡",
        name: "LeetCode GraphQL API",
        desc: "submitStats, userCalendar, tagProblemCounts, contestHistory",
      },
      {
        icon: "🔵",
        name: "Codeforces REST API",
        desc: "user.info, user.rating, user.status (AC submissions)",
      },
      {
        icon: "🟠",
        name: "CodeChef HTML Scraper",
        desc: "profile page parsed via Cheerio for rating, rank, stars",
      },
    ],
  },
  {
    label: "Adapter Layer",
    color: "border-purple-500/30 bg-purple-500/[0.04]",
    accent: "text-purple-400",
    nodes: [
      {
        icon: "🔄",
        name: "leetcodeAdapter.js",
        desc: "Normalizes raw LC DB doc → standard shape with typed fields",
      },
      {
        icon: "🔄",
        name: "codeforcesAdapter.js",
        desc: "Normalizes CF doc, flattens ratingHistory & submissionCalendar",
      },
      {
        icon: "🔄",
        name: "codechefAdapter.js",
        desc: "Normalizes CC doc → standard shape for engine consumption",
      },
    ],
  },
  {
    label: "Analytics Engine",
    color: "border-indigo-500/30 bg-indigo-500/[0.04]",
    accent: "text-indigo-400",
    nodes: [
      {
        icon: "⚙️",
        name: "analyticsEngine.js",
        desc: "Orchestrates adapters → analyticsService → insights → recommendations",
      },
      {
        icon: "📐",
        name: "analyticsService.js",
        desc: "Pure functions: topicMastery, readinessScore, solvingVelocity, predictRating",
      },
      {
        icon: "📋",
        name: "metricsRegistry.js",
        desc: "Single source of truth: formula definitions, weights, thresholds",
      },
    ],
  },
  {
    label: "Insights & Recommendations",
    color: "border-green-500/30 bg-green-500/[0.04]",
    accent: "text-green-400",
    nodes: [
      {
        icon: "💡",
        name: "insightEngine.js",
        desc: "Generates context-aware text insights: strengths, warnings, tips",
      },
      {
        icon: "📚",
        name: "recommendationService.js",
        desc: "Selects curated problem sets for weak topics from PROBLEM_BANK",
      },
      {
        icon: "🤖",
        name: "aiService.js",
        desc: "GPT-powered: profile analysis, weakness detection, study roadmaps",
      },
    ],
  },
  {
    label: "API Layer",
    color: "border-yellow-500/30 bg-yellow-500/[0.04]",
    accent: "text-yellow-400",
    nodes: [
      {
        icon: "🛣️",
        name: "GET /api/analytics/full",
        desc: "Single endpoint — returns all analytics, insights, predictions",
      },
      {
        icon: "🛣️",
        name: "GET /api/analytics/heatmap",
        desc: "Combined LC + CF submission calendar for 365-day heatmap",
      },
      {
        icon: "🛣️",
        name: "POST /api/stats/refresh",
        desc: "Re-syncs all linked platforms, invalidates analytics cache",
      },
    ],
  },
  {
    label: "Frontend Dashboard",
    color: "border-rose-500/30 bg-rose-500/[0.04]",
    accent: "text-rose-400",
    nodes: [
      {
        icon: "📊",
        name: "Dashboard",
        desc: "Heatmap, difficulty pie, contest rating toggle (CF/LC/CC), readiness ring",
      },
      {
        icon: "🧠",
        name: "AIInsights",
        desc: "Topic mastery radar, velocity chart, predictions, topic breakdown",
      },
      {
        icon: "🏅",
        name: "ContestHistory",
        desc: "Per-platform contest history charts (CF/LC/CC tabs)",
      },
      {
        icon: "🗺️",
        name: "Recommendations",
        desc: "Practice problems ranked by topic weakness and difficulty",
      },
    ],
  },
];

const TECH_STACK = [
  {
    label: "Frontend",
    items: ["React 18", "Vite", "Tailwind CSS", "Framer Motion", "Recharts"],
  },
  {
    label: "Backend",
    items: ["Node.js", "Express", "MongoDB + Mongoose", "Redis (cache)"],
  },
  { label: "Auth", items: ["JWT", "bcrypt", "Protected routes"] },
  {
    label: "External",
    items: [
      "LeetCode GraphQL",
      "Codeforces REST",
      "CodeChef scraper",
      "OpenAI API",
    ],
  },
];

function Arrow() {
  return (
    <div className="flex justify-center my-1">
      <div className="flex flex-col items-center gap-0.5">
        <div className="w-px h-4 bg-white/10" />
        <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-white/20" />
      </div>
    </div>
  );
}

export default function Architecture() {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-extrabold text-white mb-1">
          System Architecture{" "}
          <span className="text-[#6366f1]">AlgoPulse AI</span>
        </h1>
        <p className="text-[#6b7280] text-sm">
          End-to-end data pipeline: from external APIs through the analytics
          engine to the React dashboard. Built with separation of concerns —
          adapters, engine, insights, and registry are independent layers.
        </p>
      </motion.div>

      {/* Pipeline */}
      <div>
        {LAYERS.map((layer, i) => (
          <div key={layer.label}>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className={`rounded-2xl border ${layer.color} p-4`}
            >
              <p
                className={`text-xs font-bold uppercase tracking-widest mb-3 ${layer.accent}`}
              >
                {String(i + 1).padStart(2, "0")} — {layer.label}
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {layer.nodes.map((node) => (
                  <div
                    key={node.name}
                    className="rounded-xl border border-white/8 bg-[#0d1117] px-3 py-2.5"
                  >
                    <p className="text-xs font-semibold text-white mb-0.5">
                      {node.icon} {node.name}
                    </p>
                    <p className="text-[10px] text-[#6b7280] leading-relaxed">
                      {node.desc}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
            {i < LAYERS.length - 1 && <Arrow />}
          </div>
        ))}
      </div>

      {/* Tech Stack */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl border border-white/10 bg-[#0d1117] p-5"
      >
        <h2 className="font-semibold text-sm mb-4 text-white">Tech Stack</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TECH_STACK.map((cat) => (
            <div key={cat.label}>
              <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mb-2 font-semibold">
                {cat.label}
              </p>
              <div className="space-y-1">
                {cat.items.map((item) => (
                  <span
                    key={item}
                    className="block text-xs text-[#d1d5db] bg-white/[0.03] border border-white/8 rounded-lg px-2.5 py-1.5"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Design Principles */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="rounded-2xl border border-white/10 bg-[#0d1117] p-5"
      >
        <h2 className="font-semibold text-sm mb-4 text-white">
          Design Principles
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            {
              icon: "🔒",
              title: "Separation of Concerns",
              desc: "Controllers → Engine → Adapters → Services. Each layer has one responsibility.",
            },
            {
              icon: "📐",
              title: "Metrics Registry",
              desc: "Single source of truth for all formula weights, thresholds, and descriptions.",
            },
            {
              icon: "⚡",
              title: "Caching Strategy",
              desc: "Redis 5-min cache on analytics and recommendations to minimize API calls.",
            },
            {
              icon: "🔄",
              title: "Adapter Pattern",
              desc: "External API/DB schemas normalized before analytics processing — easy to swap sources.",
            },
            {
              icon: "💡",
              title: "Insight Generation",
              desc: "Rule-based engine generates personalized, context-aware coaching insights.",
            },
            {
              icon: "🎯",
              title: "Adaptive Scoring",
              desc: "Readiness score automatically adjusts formula weights based on which platforms are linked.",
            },
          ].map((p) => (
            <div
              key={p.title}
              className="rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5"
            >
              <p className="font-semibold text-white mb-1">
                {p.icon} {p.title}
              </p>
              <p className="text-[#6b7280] leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
