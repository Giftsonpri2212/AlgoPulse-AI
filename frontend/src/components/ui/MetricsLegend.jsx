/**
 * MetricsLegend.jsx
 * Floating panel that explains every metric formula used in the platform.
 * Toggle with the ? button — appears in the bottom-right corner.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const METRICS = [
  {
    name: "Interview Readiness",
    icon: "🎯",
    color: "text-indigo-400",
    formulas: [
      {
        label: "With Codeforces linked",
        formula:
          "(solved/500)×25 + (hard/150)×25 + (cfRating/2500)×25 + (streak/60)×10 + (coverage/100)×15",
      },
      {
        label: "LeetCode only (no penalty)",
        formula:
          "(solved/500)×40 + (hard/150)×30 + (streak/60)×15 + (coverage/100)×15",
      },
    ],
    note: "Score 0–100. Green ≥70 = Interview Ready.",
  },
  {
    name: "Leaderboard Score",
    icon: "🏆",
    color: "text-yellow-400",
    formulas: [
      {
        label: "Formula",
        formula: "Easy×1 + Medium×3 + Hard×5 + CF_rating×0.1 + CC_rating×0.1",
      },
    ],
    note: "Rewards harder problems and multi-platform participation.",
  },
  {
    name: "Topic Mastery",
    icon: "📚",
    color: "text-green-400",
    formulas: [
      {
        label: "Tiers",
        formula:
          "1–5 → 20%  |  6–15 → 40%  |  16–30 → 60%  |  31–60 → 80%  |  60+ → 100%",
      },
    ],
    note: "Based on problems solved per tag. 12 core interview topics always shown.",
  },
  {
    name: "Solving Velocity",
    icon: "⚡",
    color: "text-blue-400",
    formulas: [
      {
        label: "Formula",
        formula: "total_submissions (last 30 days) ÷ active_days",
      },
    ],
    note: "Active day = any day with ≥1 submission. Reflects real solving intensity.",
  },
  {
    name: "Topic Coverage",
    icon: "🗺️",
    color: "text-purple-400",
    formulas: [
      {
        label: "Formula",
        formula: "count(topics with mastery ≥ 40%) ÷ 12 × 100",
      },
    ],
    note: "Measures breadth across the 12 core DSA interview topics.",
  },
  {
    name: "Rating Prediction",
    icon: "📈",
    color: "text-cyan-400",
    formulas: [
      {
        label: "Formula",
        formula: "avg(last 5 contest ratings) + trend_delta",
      },
    ],
    note: "Simple moving average over last 5 contests. Range = predicted ± 30.",
  },
];

export default function MetricsLegend() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[380px] rounded-2xl border border-white/10 bg-[#0d1117] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/8 bg-white/[0.02]">
              <span className="font-semibold text-sm text-white">
                📐 Metrics Reference
              </span>
              <button
                onClick={() => setOpen(false)}
                className="text-[#6b7280] hover:text-white text-xs transition"
              >
                ✕ close
              </button>
            </div>

            {/* Metrics list */}
            <div className="overflow-y-auto max-h-[420px] p-3 space-y-2">
              {METRICS.map((m) => (
                <div
                  key={m.name}
                  className="rounded-xl border border-white/8 bg-white/[0.02] p-3"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span>{m.icon}</span>
                    <span className={`text-xs font-bold ${m.color}`}>
                      {m.name}
                    </span>
                  </div>
                  {m.formulas.map((f) => (
                    <div key={f.label} className="mb-1">
                      <p className="text-[10px] text-[#6b7280] mb-0.5">
                        {f.label}
                      </p>
                      <code className="block text-[10px] text-[#a5b4fc] bg-[#1e1b4b]/40 rounded px-2 py-1 font-mono leading-relaxed break-all">
                        {f.formula}
                      </code>
                    </div>
                  ))}
                  <p className="text-[10px] text-[#6b7280] mt-1.5 italic">
                    {m.note}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-xl border transition-all
          ${
            open
              ? "bg-indigo-600 border-indigo-500 text-white shadow-indigo-500/30"
              : "bg-[#0d1117] border-white/10 text-[#9ca3af] hover:border-indigo-500/50 hover:text-white"
          }`}
        title="Metrics reference"
      >
        ?
      </button>
    </div>
  );
}
