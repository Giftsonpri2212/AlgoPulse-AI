import { useCallback, useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  platformApi,
  leaderboardApi,
  analyticsApi,
  statsApi,
} from "../services/api";
import ConnectPlatformModal from "../components/ui/ConnectPlatformModal";

const PLATFORMS = [
  { key: "leetcode", name: "LeetCode", color: "text-yellow-400", icon: "🟡" },
  { key: "codeforces", name: "Codeforces", color: "text-blue-400", icon: "🔵" },
  { key: "codechef", name: "CodeChef", color: "text-amber-500", icon: "🟤" },
];

function computeBadges({
  totalSolved,
  hardSolved,
  streak,
  contestsCount,
  rating,
  linkedCount,
}) {
  return [
    {
      icon: "💯",
      label: "100 Problems",
      desc: "Solved 100+ problems",
      earned: totalSolved >= 100,
    },
    {
      icon: "🔥",
      label: "30 Day Streak",
      desc: "30 consecutive days",
      earned: streak >= 30,
    },
    {
      icon: "⚡",
      label: "Speed Solver",
      desc: "Solved 200+ problems",
      earned: totalSolved >= 200,
    },
    {
      icon: "🏆",
      label: "Contest King",
      desc: "Participated in 10+ contests",
      earned: contestsCount >= 10,
    },
    {
      icon: "🧠",
      label: "Hard Crusher",
      desc: "Solved 50+ hard problems",
      earned: hardSolved >= 50,
    },
    {
      icon: "🌍",
      label: "CF Expert",
      desc: "Codeforces rating 1600+",
      earned: rating >= 1600,
    },
  ];
}

export default function Profile() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const displayName = user.name || "User";
  const initial = displayName.charAt(0).toUpperCase();

  const [linked, setLinked] = useState({});
  const [rank, setRank] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [overview, setOverview] = useState({});
  const [connectOpen, setConnectOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState("leetcode");
  const [connecting, setConnecting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [p, r, an, ov] = await Promise.all([
        platformApi.getMyPlatforms(),
        leaderboardApi.getMyRank(),
        analyticsApi.getOverview().catch(() => null),
        statsApi.getOverview().catch(() => null),
      ]);
      setLinked(p?.data?.platforms || {});
      setRank(r?.data?.data || null);
      setAnalytics(an?.data?.data || null);
      setOverview(ov?.data?.data || {});
    } catch {
      setLinked({});
      setRank(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const linkedCount = PLATFORMS.filter((p) => linked[p.key]).length;

  const lc = overview?.leetcode?.stats ?? {};
  const cf = overview?.codeforces?.stats ?? {};

  const totalSolved = (lc.totalSolved || 0) + (cf.problemsSolved || 0);
  const hardSolved = lc.hardSolved || 0;
  const streak = lc.streak || analytics?.streak?.current || 0;
  const contestsCount = cf.contestsCount || 0;
  const rating = cf.rating || 0;

  const badges = useMemo(
    () =>
      computeBadges({
        totalSolved,
        hardSolved,
        streak,
        contestsCount,
        rating,
        linkedCount,
      }),
    [totalSolved, hardSolved, streak, contestsCount, rating, linkedCount],
  );

  const openConnect = (platform) => {
    setSelectedPlatform(platform);
    setConnectOpen(true);
  };
  const handleConnect = async (username) => {
    try {
      setConnecting(true);
      await platformApi.linkPlatform({ platform: selectedPlatform, username });
      await fetchData();
      setConnectOpen(false);
    } finally {
      setConnecting(false);
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 space-y-6">
        {/* Profile Header */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/10 bg-[#0d1117] p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-3xl font-bold shadow-[0_0_30px_rgba(99,102,241,0.3)] flex-shrink-0">
              {initial}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{displayName}</h1>
              <p className="text-[#6b7280] text-sm mt-0.5">
                {user.email || ""}
              </p>
              {user.college && (
                <p className="text-xs text-[#6b7280] mt-0.5">
                  📍 {user.college}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs bg-[#6366f1]/20 text-[#a5b4fc] border border-[#6366f1]/30 px-2.5 py-1 rounded-full">
                  CP Enthusiast
                </span>
                {streak > 0 && (
                  <span className="text-xs bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2.5 py-1 rounded-full">
                    🔥 {streak} day streak
                  </span>
                )}
                {linkedCount > 0 && (
                  <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 px-2.5 py-1 rounded-full">
                    {linkedCount} platforms linked
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="mt-5 grid sm:grid-cols-4 gap-3">
            <Info
              title="Global Rank"
              value={rank?.rank ? `#${rank.rank}` : "—"}
            />
            <Info title="Overall Score" value={rank?.score ?? "—"} />
            <Info
              title="Total Solved"
              value={totalSolved || "—"}
              sub={linkedCount > 0 ? "across all platforms" : "link platforms"}
            />
            <Info
              title="Interview Readiness"
              value={
                analytics?.readiness?.score != null
                  ? `${analytics.readiness.score}/100`
                  : "—"
              }
              sub={analytics?.readiness?.level}
            />
          </div>
        </motion.section>

        {/* Platform Stats */}
        {!loading && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="rounded-2xl border border-white/10 bg-[#0d1117] p-5"
          >
            <h2 className="font-semibold mb-4">Platform Statistics</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* LeetCode card */}
              <PlatformCard
                icon="🟡"
                name="LeetCode"
                color="text-yellow-400"
                username={linked.leetcode}
                stats={
                  lc.totalSolved
                    ? [
                        { label: "Total Solved", value: lc.totalSolved },
                        {
                          label: "Easy / Med / Hard",
                          value: `${lc.easySolved || 0} / ${lc.mediumSolved || 0} / ${lc.hardSolved || 0}`,
                        },
                        { label: "Streak", value: `${lc.streak || 0} days` },
                      ]
                    : null
                }
                onConnect={() => openConnect("leetcode")}
              />
              {/* Codeforces card */}
              <PlatformCard
                icon="🔵"
                name="Codeforces"
                color="text-blue-400"
                username={linked.codeforces}
                stats={
                  cf.rating
                    ? [
                        { label: "Rating", value: cf.rating },
                        { label: "Rank", value: capitalize(cf.rank || "—") },
                        {
                          label: "Problems Solved",
                          value: cf.problemsSolved || 0,
                        },
                      ]
                    : null
                }
                onConnect={() => openConnect("codeforces")}
              />
              {/* CodeChef card */}
              <PlatformCard
                icon="🟤"
                name="CodeChef"
                color="text-amber-500"
                username={linked.codechef}
                stats={null}
                onConnect={() => openConnect("codechef")}
              />
            </div>
          </motion.section>
        )}

        {/* Achievement Badges */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="rounded-2xl border border-white/10 bg-[#0d1117] p-5"
        >
          <h2 className="font-semibold mb-1">Achievements</h2>
          <p className="text-xs text-[#6b7280] mb-5">
            Badges earned through your coding journey
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {badges.map((b) => (
              <div
                key={b.label}
                className={`rounded-xl border p-4 text-center transition ${
                  b.earned
                    ? "border-[#6366f1]/30 bg-[#6366f1]/8"
                    : "border-white/5 bg-white/[0.01] opacity-40 grayscale"
                }`}
              >
                <div className="text-3xl mb-2">{b.icon}</div>
                <p className="text-xs font-semibold text-[#e5e7eb]">
                  {b.label}
                </p>
                <p className="text-[10px] text-[#6b7280] mt-0.5 leading-tight">
                  {b.desc}
                </p>
                {b.earned && (
                  <p className="text-[10px] text-[#6366f1] mt-1.5 font-semibold">
                    Earned ✓
                  </p>
                )}
              </div>
            ))}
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
    </>
  );
}

function PlatformCard({ icon, name, color, username, stats, onConnect }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4 flex flex-col gap-2">
      <p className={`font-semibold text-sm flex items-center gap-2 ${color}`}>
        <span>{icon}</span>
        {name}
      </p>
      {username ? (
        <>
          <p className="text-xs text-[#6b7280]">@{username}</p>
          {stats ? (
            <div className="space-y-1 mt-1">
              {stats.map((s) => (
                <div key={s.label} className="flex justify-between text-xs">
                  <span className="text-[#6b7280]">{s.label}</span>
                  <span className="font-semibold text-[#e5e7eb]">
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#6b7280] italic">Sync to see stats</p>
          )}
        </>
      ) : (
        <button
          onClick={onConnect}
          className="mt-1 px-3 py-1.5 rounded-lg bg-[#6366f1] hover:bg-[#5458e8] text-xs font-semibold text-white transition"
        >
          Connect
        </button>
      )}
    </div>
  );
}

function Info({ title, value, sub }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3">
      <p className="text-xs text-[#6b7280]">{title}</p>
      <p className="text-xl font-bold mt-0.5">{value}</p>
      {sub && <p className="text-xs text-[#6366f1] mt-0.5">{sub}</p>}
    </div>
  );
}

function capitalize(str) {
  return String(str).replace(/\b\w/g, (c) => c.toUpperCase());
}
