import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { analyticsApi } from "../services/api";

const diffColor = {
  Easy: "text-green-400 bg-green-400/10 border-green-400/20",
  Medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  Hard: "text-red-400 bg-red-400/10 border-red-400/20",
};

const topicIcons = {
  arrays: "📦",
  strings: "🔤",
  "hash-table": "🗂️",
  "dynamic-programming": "🧩",
  graphs: "🌐",
  trees: "🌲",
  "binary-search": "🔍",
  greedy: "⚡",
  "two-pointers": "👆",
  backtracking: "🔄",
  "bit-manipulation": "💡",
  math: "📐",
  sorting: "🔢",
  recursion: "🔁",
  "linked-list": "🔗",
  stack: "📚",
  queue: "📋",
  heap: "⛰️",
  trie: "🌳",
};

const cardCls = "rounded-2xl border border-white/10 bg-[#0d1117] p-5 shadow-sm";

export default function Recommendations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTopic, setActiveTopic] = useState(null);

  useEffect(() => {
    analyticsApi
      .getRecommendations()
      .then((r) => {
        const d = r?.data?.data;
        setData(d);
        if (d?.weakTopics?.length) setActiveTopic(d.weakTopics[0]);
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  // Build problems for active topic from recommendations list
  const topicProblems =
    data?.recommendations?.filter((r) => r.topic === activeTopic) || [];
  const topics = data?.weakTopics || [];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Smart Recommendations
        </h1>
        <p className="text-sm text-[#9ca3af] mt-1">
          AI-powered problem suggestions based on your weak areas.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Skill Level Badge */}
          {data?.skillLevel && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#6366f1]/30 bg-[#6366f1]/10 px-4 py-1.5 text-sm">
              <span className="text-[#a5b4fc] font-medium">Skill Level:</span>
              <span className="font-bold text-white">{data.skillLevel}</span>
            </div>
          )}

          {/* Daily Plan */}
          {data?.dailyPlan?.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className={cardCls}
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">📅</span>
                <h2 className="font-semibold">Today's Coding Plan</h2>
                <span className="ml-auto text-xs text-[#6b7280] bg-white/5 px-2.5 py-1 rounded-full">
                  {data.dailyPlan.length} problems
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {data.dailyPlan.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-4 hover:border-[#6366f1]/30 transition group"
                  >
                    <div className="text-2xl flex-shrink-0">
                      {topicIcons[item.topic] || "💻"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#6b7280] capitalize">
                        {item.topic.replace(/-/g, " ")}
                      </p>
                      <p className="text-sm font-medium truncate">
                        {item.problem?.name}
                      </p>
                      <span
                        className={`text-xs px-1.5 py-0.5 rounded border ${diffColor[item.problem?.difficulty] || diffColor.Medium}`}
                      >
                        {item.problem?.difficulty}
                      </span>
                    </div>
                    <a
                      href={item.problem?.link}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-[#6366f1] hover:bg-[#5458e8] text-xs text-white font-semibold transition opacity-0 group-hover:opacity-100"
                    >
                      Solve →
                    </a>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Topic Strength + Problem List */}
          {topics.length > 0 && (
            <div className="grid lg:grid-cols-5 gap-6">
              {/* Topic Strength Panel */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#0d1117] p-5 h-fit"
              >
                <h2 className="font-semibold mb-1">Weak Topics</h2>
                <p className="text-xs text-[#6b7280] mb-5">
                  Click a topic to see recommended problems
                </p>
                <div className="space-y-2.5">
                  {topics.map((topic) => {
                    const topicData = data?.recommendations?.find(
                      (r) => r.topic === topic,
                    );
                    const mastery = topicData?.mastery ?? 0;
                    return (
                      <button
                        key={topic}
                        onClick={() => setActiveTopic(topic)}
                        className={`w-full text-left rounded-xl p-3.5 border transition-all duration-200 ${
                          activeTopic === topic
                            ? "border-[#6366f1]/50 bg-[#6366f1]/10"
                            : "border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]"
                        }`}
                      >
                        <div className="flex justify-between items-center mb-2.5">
                          <span className="text-sm font-medium text-[#e5e7eb] flex items-center gap-2">
                            <span>{topicIcons[topic] || "💻"}</span>
                            <span className="capitalize">
                              {topic.replace(/-/g, " ")}
                            </span>
                          </span>
                          <span
                            className={`text-xs font-bold ${mastery < 40 ? "text-red-400" : mastery < 65 ? "text-yellow-400" : "text-green-400"}`}
                          >
                            {mastery}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${mastery}%`,
                              background:
                                mastery < 40
                                  ? "#ef4444"
                                  : mastery < 65
                                    ? "#f59e0b"
                                    : "#22c55e",
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-5 rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
                  <p className="text-xs font-semibold text-orange-400 mb-1">
                    ⚠️ Focus Area
                  </p>
                  <p className="text-sm text-[#9ca3af]">
                    Focus on{" "}
                    <span className="text-white font-medium capitalize">
                      {topics[0]?.replace(/-/g, " ")}
                    </span>{" "}
                    — your weakest topic. 2 problems/day for 2 weeks will show
                    significant improvement.
                  </p>
                </div>
              </motion.div>

              {/* Problem List */}
              <div className="lg:col-span-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTopic}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-2xl border border-white/10 bg-[#0d1117] p-5"
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="h-10 w-10 rounded-xl bg-[#6366f1]/20 flex items-center justify-center text-xl">
                        {topicIcons[activeTopic] || "💻"}
                      </div>
                      <div>
                        <h2 className="font-semibold capitalize">
                          {activeTopic?.replace(/-/g, " ")}
                        </h2>
                        <p className="text-xs text-[#6b7280] mt-0.5">
                          {topicProblems.length} problems recommended
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {topicProblems.map((p, i) => (
                        <motion.div
                          key={p.name}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.07 }}
                          className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3.5 hover:border-white/10 hover:bg-white/[0.04] transition group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-7 w-7 rounded-lg bg-[#6366f1]/20 flex items-center justify-center text-xs font-bold text-[#818cf8] flex-shrink-0">
                              {i + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">
                                {p.name}
                              </p>
                              <p className="text-xs text-[#6b7280]">
                                {p.platform}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full border ${diffColor[p.difficulty] || diffColor.Medium}`}
                            >
                              {p.difficulty}
                            </span>
                            <a
                              href={p.link}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-[#6366f1] hover:bg-[#5458e8] text-xs text-white font-semibold transition opacity-0 group-hover:opacity-100"
                            >
                              Practice →
                            </a>
                          </div>
                        </motion.div>
                      ))}
                      {!topicProblems.length && (
                        <p className="text-sm text-[#6b7280] text-center py-8">
                          Select a topic to see problems
                        </p>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mt-4 rounded-2xl border border-[#6366f1]/20 bg-[#6366f1]/5 p-4 flex items-start gap-3"
                >
                  <span className="text-xl flex-shrink-0">💡</span>
                  <div>
                    <p className="text-sm font-semibold text-[#a5b4fc]">
                      Pro Tip
                    </p>
                    <p className="text-xs text-[#9ca3af] mt-1">
                      Solve 2–3 problems per weak topic daily. Consistent
                      practice over 2 weeks dramatically improves your rating.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          )}

          {!topics.length && !loading && (
            <div className={`${cardCls} text-center py-12`}>
              <p className="text-[#6b7280]">
                Connect your platforms and sync stats to get personalized
                recommendations.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
