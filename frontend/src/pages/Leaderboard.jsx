import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { leaderboardApi } from "../services/api";

const trendIcon = { up: "↑", down: "↓", flat: "→" };
const trendColor = {
  up: "text-green-400",
  down: "text-red-400",
  flat: "text-[#6b7280]",
};

export default function Leaderboard() {
  const [allRows, setAllRows] = useState([]);
  const [rows, setRows] = useState([]);
  const [activeFilter, setActiveFilter] = useState(0);
  const [loading, setLoading] = useState(true);
  const [collegeInput, setCollegeInput] = useState("");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await leaderboardApi.getGlobal("");
        const data = res?.data?.data || [];
        setAllRows(data);
        setRows(data);
      } catch {
        setAllRows([]);
        setRows([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Filter logic
  useEffect(() => {
    if (activeFilter === 0) {
      // Global — all users sorted by score
      setRows(allRows);
    } else if (activeFilter === 1) {
      // Top 10 — slice top 10
      setRows(allRows.slice(0, 10));
    } else if (activeFilter === 2) {
      // College — filter by current user's college
      const myCollege = currentUser?.college?.trim().toLowerCase();
      if (myCollege) {
        setRows(
          allRows.filter((u) => u.college?.toLowerCase().includes(myCollege)),
        );
      } else {
        setRows(allRows.filter((u) => !!u.college));
      }
    }
  }, [activeFilter, allRows]);

  const myRank = allRows.findIndex((u) => u.name === currentUser?.name) + 1;

  const FILTERS = [
    { label: "Global", count: allRows.length },
    { label: "Top 10", count: Math.min(10, allRows.length) },
    {
      label: currentUser?.college
        ? `${currentUser.college.split(" ")[0]}`
        : "College",
      count: null,
    },
  ];

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end gap-3 justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leaderboard</h1>
          <p className="text-sm text-[#6b7280] mt-1">
            Top developers ranked by overall score.
          </p>
        </div>
        {myRank > 0 && (
          <div className="rounded-xl border border-[#6366f1]/30 bg-[#6366f1]/8 px-4 py-2 text-sm">
            <span className="text-[#6b7280]">Your rank: </span>
            <span className="font-bold text-[#a5b4fc]">#{myRank}</span>
            <span className="text-[#6b7280] ml-2">of {allRows.length}</span>
          </div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-white/10 bg-[#0d1117] overflow-hidden"
      >
        <div className="p-5 border-b border-white/5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div>
            <h2 className="font-semibold">Rankings</h2>
            <p className="text-xs text-[#6b7280] mt-0.5">
              {rows.length} developers · scored by LC + CF rating
            </p>
          </div>
          <div className="flex gap-1.5">
            {FILTERS.map((f, i) => (
              <button
                key={f.label}
                onClick={() => setActiveFilter(i)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  activeFilter === i
                    ? "bg-[#6366f1] text-white"
                    : "bg-white/5 text-[#6b7280] hover:text-white hover:bg-white/10"
                }`}
              >
                {f.label}
                {f.count != null ? ` (${f.count})` : ""}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-2 border-[#6366f1] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-[#6b7280] text-sm">Loading leaderboard…</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="text-left py-3 px-5 text-[#6b7280] font-medium">
                    Rank
                  </th>
                  <th className="text-left py-3 px-5 text-[#6b7280] font-medium">
                    Developer
                  </th>
                  <th className="text-left py-3 px-5 text-[#6b7280] font-medium">
                    Score
                  </th>
                  <th className="text-left py-3 px-5 text-[#6b7280] font-medium">
                    Solved
                  </th>
                  <th className="text-left py-3 px-5 text-[#6b7280] font-medium">
                    CF Rating
                  </th>
                  <th className="text-left py-3 px-5 text-[#6b7280] font-medium">
                    Streak
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u, i) => {
                  const isMe = u.name === currentUser?.name;
                  return (
                    <motion.tr
                      key={u._id || i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: Math.min(i, 15) * 0.03 }}
                      className={`border-b border-white/5 transition ${
                        isMe
                          ? "bg-[#6366f1]/10 border-[#6366f1]/20"
                          : i < 3
                            ? "bg-[#6366f1]/[0.03] hover:bg-white/[0.03]"
                            : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <td className="py-3.5 px-5 font-bold">
                        {i === 0 ? (
                          "🥇"
                        ) : i === 1 ? (
                          "🥈"
                        ) : i === 2 ? (
                          "🥉"
                        ) : (
                          <span className="text-[#6b7280]">{i + 1}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${isMe ? "bg-[#6366f1]" : "bg-gradient-to-br from-[#374151] to-[#1f2937]"}`}
                          >
                            {(u.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p
                              className={`font-medium ${isMe ? "text-[#a5b4fc]" : "text-[#e5e7eb]"}`}
                            >
                              {u.name || "User"}
                              {isMe && (
                                <span className="ml-1.5 text-[10px] text-[#6366f1] font-bold">
                                  (you)
                                </span>
                              )}
                            </p>
                            {u.college && (
                              <p className="text-xs text-[#6b7280]">
                                {u.college}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-[#a5b4fc]">
                        {u.score ?? 0}
                      </td>
                      <td className="py-3.5 px-5 text-[#9ca3af]">
                        {u.totalSolved ?? 0}
                      </td>
                      <td className="py-3.5 px-5 text-[#9ca3af]">
                        {u.rating ? u.rating : "—"}
                      </td>
                      <td className="py-3.5 px-5 text-[#9ca3af]">
                        {u.streak ? `${u.streak}🔥` : "—"}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
            {!rows.length && (
              <div className="py-16 text-center">
                <p className="text-[#6b7280] text-sm">
                  No developers found for this filter.
                </p>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
