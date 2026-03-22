import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiExternalLink, FiX, FiMap } from "react-icons/fi";

const PATHS = [
  {
    id: "striver-a2z",
    name: "Striver A2Z",
    emoji: "🏆",
    bestFor: "Complete beginners learning DSA from scratch",
    difficulty: "Beginner → Advanced",
    difficultyTag: "beginner",
    problems: 455,
    link: "https://takeuforward.org/strivers-a2z-dsa-course/",
    color: "#6366f1",
    bg: "from-indigo-500/10",
    structure: "Step-by-step progression from arrays to advanced DP and graphs",
    why: "The most structured path — ideal if you want a full curriculum instead of random problems. Covers every topic systematically.",
    topics: [
      "Arrays",
      "Strings",
      "Linked Lists",
      "Recursion",
      "Binary Search",
      "Trees",
      "Graphs",
      "Dynamic Programming",
      "Greedy",
    ],
  },
  {
    id: "neetcode-150",
    name: "NeetCode 150",
    emoji: "⚡",
    bestFor: "Interview preparation for product companies",
    difficulty: "Intermediate",
    difficultyTag: "intermediate",
    problems: 150,
    link: "https://neetcode.io/practice",
    color: "#22c55e",
    bg: "from-green-500/10",
    structure:
      "Curated 150 problems grouped by pattern with video explanations",
    why: "Best ROI per problem — each problem teaches a reusable pattern. Perfect if you have 2–3 months for interview prep.",
    topics: [
      "Two Pointers",
      "Sliding Window",
      "Stack",
      "Binary Search",
      "Trees",
      "Graphs",
      "1D DP",
      "2D DP",
      "Tries",
    ],
  },
  {
    id: "blind-75",
    name: "Blind 75",
    emoji: "🎯",
    bestFor: "Focused FAANG prep with minimum problems",
    difficulty: "Intermediate → Hard",
    difficultyTag: "advanced",
    problems: 75,
    link: "https://leetcode.com/discuss/general-discussion/460599/blind-75-leetcode-questions",
    color: "#f59e0b",
    bg: "from-amber-500/10",
    structure:
      "75 hand-picked problems covering all core FAANG interview patterns",
    why: "The gold standard for FAANG prep. If you can solve all 75 comfortably, you're interview ready for most top companies.",
    topics: [
      "Arrays",
      "Bit Manipulation",
      "Dynamic Programming",
      "Graph",
      "Interval",
      "Linked List",
      "Matrix",
      "String",
      "Tree",
    ],
  },
  {
    id: "love-babbar-450",
    name: "Love Babbar 450",
    emoji: "📚",
    bestFor: "Comprehensive DSA coverage for placements",
    difficulty: "Beginner → Advanced",
    difficultyTag: "beginner",
    problems: 450,
    link: "https://www.geeksforgeeks.org/dsa-sheet-by-love-babbar/",
    color: "#a855f7",
    bg: "from-purple-500/10",
    structure: "450 problems organized by topic with increasing difficulty",
    why: "Popular for campus placements in India. Covers the widest variety of problems and is well-suited for company-specific prep.",
    topics: [
      "Arrays",
      "Matrix",
      "Strings",
      "Searching",
      "Sorting",
      "Linked List",
      "Binary Trees",
      "BST",
      "Greedy",
      "DP",
      "Backtracking",
    ],
  },
];

const DIFFICULTY_BADGE = {
  beginner: {
    label: "🟢 Beginner",
    cls: "bg-green-500/15 text-green-400 border-green-500/20",
  },
  intermediate: {
    label: "🟡 Intermediate",
    cls: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  },
  advanced: {
    label: "🔴 Advanced",
    cls: "bg-red-500/15 text-red-400 border-red-500/20",
  },
};

export default function DSAPaths() {
  const [selected, setSelected] = useState(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!selected) return;
    const h = (e) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [selected]);

  return (
    <div className="min-h-screen p-6 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <FiMap className="text-white" size={18} />
          </div>
          <h1 className="text-2xl font-bold text-white">
            Not sure where to start DSA? 🗺️
          </h1>
        </div>
        <p className="text-[#6b7280] ml-12">
          Choose a structured sheet that fits where you are right now.
        </p>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {PATHS.map((path, i) => {
          const badge = DIFFICULTY_BADGE[path.difficultyTag];
          return (
            <motion.div
              key={path.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -3, transition: { duration: 0.15 } }}
              onClick={() => setSelected(path)}
              className={`relative cursor-pointer rounded-2xl border bg-gradient-to-b ${path.bg} to-transparent p-5 transition-all duration-200 hover:shadow-xl group border-white/8 hover:border-white/15`}
            >
              <div className="flex items-start gap-3 mb-4">
                <div
                  className="h-11 w-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{
                    background: `${path.color}18`,
                    border: `1px solid ${path.color}30`,
                  }}
                >
                  {path.emoji}
                </div>
                <div>
                  <h3 className="font-bold text-white text-base leading-tight">
                    {path.name}
                  </h3>
                  <p className="text-xs text-[#6b7280] mt-0.5">
                    {path.bestFor}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap mb-3">
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}
                >
                  {badge.label}
                </span>
                <span className="text-[10px] text-[#6b7280] bg-white/5 border border-white/8 px-2 py-0.5 rounded-full">
                  {path.problems} problems
                </span>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs text-[#4b5563]">{path.difficulty}</p>
                <span
                  className="text-xs font-semibold opacity-0 group-hover:opacity-100 transition"
                  style={{ color: path.color }}
                >
                  View details →
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Modal */}
      <PathModal
        path={selected}
        onClose={() => setSelected(null)}
        overlayRef={overlayRef}
      />
    </div>
  );
}

function PathModal({ path, onClose, overlayRef }) {
  if (!path) return null;
  const badge = DIFFICULTY_BADGE[path.difficultyTag];

  return (
    <AnimatePresence>
      {path && (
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
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d1117] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div
              className="px-6 py-5 border-b border-white/8"
              style={{
                background: `linear-gradient(135deg, ${path.color}12, transparent)`,
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="h-12 w-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{
                      background: `${path.color}18`,
                      border: `1px solid ${path.color}30`,
                    }}
                  >
                    {path.emoji}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">
                      {path.name}
                    </h3>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="h-8 w-8 rounded-full flex items-center justify-center text-[#6b7280] hover:text-white hover:bg-white/10 transition"
                >
                  <FiX size={16} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
              {/* Stats row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3 text-center">
                  <p
                    className="text-2xl font-extrabold"
                    style={{ color: path.color }}
                  >
                    {path.problems}
                  </p>
                  <p className="text-[10px] text-[#6b7280] mt-1 uppercase tracking-widest">
                    Problems
                  </p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3 text-center">
                  <p className="text-sm font-bold text-white">
                    {path.difficulty}
                  </p>
                  <p className="text-[10px] text-[#6b7280] mt-1 uppercase tracking-widest">
                    Difficulty
                  </p>
                </div>
              </div>

              {/* Info sections */}
              <InfoSection title="Best For" content={path.bestFor} />
              <InfoSection title="Structure" content={path.structure} />
              <InfoSection title="Why Choose This" content={path.why} />

              {/* Topics */}
              <div>
                <p className="text-xs font-semibold text-[#9ca3af] uppercase tracking-widest mb-2">
                  Topics Covered
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {path.topics.map((t) => (
                    <span
                      key={t}
                      className="text-xs px-2.5 py-1 rounded-full border border-white/8 bg-white/[0.04] text-[#9ca3af]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="border-t border-white/8 px-6 py-4 flex gap-3">
              <a
                href={path.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm text-white transition"
                style={{
                  background: `linear-gradient(135deg, ${path.color}, ${path.color}cc)`,
                }}
              >
                Start Sheet <FiExternalLink size={14} />
              </a>
              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#6b7280] bg-white/5 hover:bg-white/10 border border-white/8 hover:text-white transition"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function InfoSection({ title, content }) {
  return (
    <div>
      <p className="text-xs font-semibold text-[#9ca3af] uppercase tracking-widest mb-1.5">
        {title}
      </p>
      <p className="text-sm text-[#d1d5db] leading-relaxed">{content}</p>
    </div>
  );
}
