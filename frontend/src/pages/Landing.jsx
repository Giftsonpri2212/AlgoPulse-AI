import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const features = [
  {
    icon: "📊",
    title: "Unified Analytics",
    desc: "Track LeetCode, Codeforces & CodeChef in one beautiful dashboard.",
  },
  {
    icon: "🔥",
    title: "Coding Heatmaps",
    desc: "Visualize your daily streaks with GitHub-style activity heatmaps.",
  },
  {
    icon: "🤖",
    title: "AI Recommendations",
    desc: "Gemini-powered problem suggestions based on your weak areas.",
  },
  {
    icon: "🏆",
    title: "Global Leaderboard",
    desc: "Compete with developers across colleges and companies worldwide.",
  },
  {
    icon: "🎯",
    title: "Interview Readiness",
    desc: "Get a real-time score showing how prepared you are for FAANG interviews.",
  },
  {
    icon: "📈",
    title: "Rating Prediction",
    desc: "AI predicts your next contest rating using historical trends.",
  },
  {
    icon: "⚡",
    title: "Daily Coding Plan",
    desc: "Auto-generated daily practice plan based on your weak topics.",
  },
  {
    icon: "🔔",
    title: "Streak Alerts",
    desc: "Never lose your streak — get notified before it resets.",
  },
];

const stats = [
  { value: "50K+", label: "Problems Tracked" },
  { value: "10K+", label: "Active Users" },
  { value: "4", label: "Platforms Supported" },
  { value: "99.9%", label: "Uptime" },
];

const mockCards = [
  {
    icon: "💻",
    label: "Problems Solved",
    val: "430",
    trend: "+12 this week",
    up: true,
  },
  {
    icon: "⭐",
    label: "Current Rating",
    val: "1,847",
    trend: "+63 this month",
    up: true,
  },
  {
    icon: "🎯",
    label: "Readiness Score",
    val: "78/100",
    trend: "Interview Ready 🚀",
    up: true,
  },
  {
    icon: "🔥",
    label: "Current Streak",
    val: "21 days",
    trend: "Personal best!",
    up: true,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050816] via-[#0a0515] to-[#050816] text-white overflow-x-hidden">
      {/* Fixed Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6 md:px-12 bg-[#050816]/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-sm font-bold">
            AP
          </div>
          <span className="font-bold text-base tracking-tight">
            AlgoPulse <span className="text-[#6366f1]">AI</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-sm text-[#9ca3af] hover:text-white transition px-4 py-2 rounded-lg hover:bg-white/5"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="text-sm bg-[#6366f1] hover:bg-[#5458e8] text-white px-4 py-2 rounded-lg font-semibold transition hover:shadow-[0_0_20px_rgba(99,102,241,0.4)]"
          >
            Get Started →
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 pt-32 md:pt-40">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] rounded-full blur-[140px] opacity-20 pointer-events-none" />
        <div className="absolute top-2/3 left-1/4 w-[300px] h-[300px] bg-gradient-to-r from-[#8b5cf6] to-[#a78bfa] rounded-full blur-[100px] opacity-15 pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 w-[250px] h-[250px] bg-gradient-to-r from-[#6366f1] to-[#3b82f6] rounded-full blur-[100px] opacity-15 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 max-w-4xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 bg-[#6366f1]/10 border border-[#6366f1]/30 rounded-full px-4 py-1.5 text-sm text-[#a5b4fc] mb-6"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#6366f1] animate-pulse" />
            AI-Powered Coding Analytics Platform
          </motion.div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight mb-6">
            Your Coding Performance,{" "}
            <span className="bg-gradient-to-r from-[#6366f1] via-[#a78bfa] to-[#818cf8] bg-clip-text text-transparent">
              Intelligently Analyzed
            </span>
          </h1>

          <p className="text-lg md:text-xl text-[#9ca3af] max-w-2xl mx-auto mb-10 leading-relaxed">
            AlgoPulse AI unifies your LeetCode, Codeforces &amp; CodeChef data
            into a single dashboard — with AI recommendations, interview
            readiness scores, and contest prediction.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-[#6366f1] hover:bg-[#5458e8] text-white font-semibold px-8 py-3.5 rounded-xl text-base transition-all hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:-translate-y-0.5"
            >
              Start Tracking Free →
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium px-8 py-3.5 rounded-xl text-base transition"
            >
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* Mock Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="relative z-10 mt-16 w-full max-w-5xl mx-auto px-4"
        >
          <div className="rounded-2xl border border-white/10 bg-[#0d1117]/95 shadow-[0_40px_100px_rgba(0,0,0,0.7)] overflow-hidden">
            <div className="h-10 bg-[#111827] border-b border-white/5 flex items-center px-4 gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500/60" />
              <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
              <div className="h-3 w-3 rounded-full bg-green-500/60" />
              <div className="ml-4 text-xs text-[#4b5563] font-mono">
                algopulse.ai/dashboard
              </div>
            </div>
            <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
              {mockCards.map((c) => (
                <div
                  key={c.label}
                  className="rounded-xl border border-white/8 bg-white/[0.03] p-4"
                >
                  <div className="text-xl mb-2">{c.icon}</div>
                  <div className="text-xs text-[#6b7280] mb-1">{c.label}</div>
                  <div className="text-xl font-bold">{c.val}</div>
                  <div className="text-xs text-green-400 mt-1.5">{c.trend}</div>
                </div>
              ))}
            </div>
            <div className="px-5 pb-5">
              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 h-28 flex items-end gap-2">
                {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map(
                  (h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t bg-[#6366f1]/40 hover:bg-[#6366f1]/70 transition"
                      style={{ height: `${h}%` }}
                    />
                  ),
                )}
              </div>
            </div>
          </div>
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-3/4 h-20 bg-[#6366f1]/20 blur-3xl pointer-events-none" />
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section className="py-16 border-y border-white/5 bg-gradient-to-r from-[#6366f1]/5 via-[#8b5cf6]/5 to-[#6366f1]/5 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center px-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-[#6366f1] to-[#a78bfa] bg-clip-text text-transparent">
                {s.value}
              </div>
              <div className="text-sm text-[#9ca3af] mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Visual Showcase - Heatmap & Skill Prediction Preview */}
      <section className="py-16 px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            Visualize Your Performance
          </h2>
          <p className="text-[#9ca3af]">
            Real-time analytics powered by AI insights
          </p>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Heatmap Preview */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-6 hover:border-[#6366f1]/40 transition-all"
          >
            <h3 className="font-semibold text-lg mb-4 text-white">
              Activity Heatmap
            </h3>
            <svg
              width="100%"
              height="140"
              className="mb-4"
              viewBox="0 0 420 140"
            >
              <defs>
                <linearGradient id="heatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#166534" stopOpacity="0.2" />
                  <stop offset="50%" stopColor="#4ade80" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity="1" />
                </linearGradient>
              </defs>
              {[...Array(52)].map((_, i) => (
                <g key={i}>
                  {[...Array(7)].map((_, j) => (
                    <rect
                      key={`${i}-${j}`}
                      x={10 + i * 8}
                      y={20 + j * 16}
                      width="7"
                      height="7"
                      rx="1"
                      fill={`url(#heatGrad)`}
                      opacity={0.3 + Math.random() * 0.7}
                    />
                  ))}
                </g>
              ))}
              <text
                x="10"
                y="135"
                fontSize="11"
                fill="#6b7280"
                fontFamily="monospace"
              >
                Past year activity
              </text>
            </svg>
            <p className="text-sm text-[#9ca3af]">
              Track daily coding activity with GitHub-style heatmaps across all
              platforms.
            </p>
          </motion.div>

          {/* Skill Prediction Preview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-6 hover:border-[#6366f1]/40 transition-all"
          >
            <h3 className="font-semibold text-lg mb-4 text-white">
              Rating Prediction
            </h3>
            <div className="flex gap-3 mb-4">
              {[
                { name: "LC", emoji: "🟠", rating: "2150", trend: "+85" },
                { name: "CF", emoji: "🔵", rating: "1920", trend: "+120" },
                { name: "CC", emoji: "🟡", rating: "1750", trend: "+65" },
              ].map((p) => (
                <div
                  key={p.name}
                  className="flex-1 rounded-lg bg-white/5 border border-white/10 p-3 text-center"
                >
                  <div className="text-xl mb-1">{p.emoji}</div>
                  <div className="text-xs text-[#9ca3af] mb-1">{p.name}</div>
                  <div className="font-semibold text-sm">{p.rating}</div>
                  <div className="text-xs text-green-400 mt-1">{p.trend}</div>
                </div>
              ))}
            </div>
            <p className="text-sm text-[#9ca3af]">
              AI-powered 3 & 6-month rating forecasts for LeetCode, Codeforces &
              CodeChef.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything you need to level up
          </h2>
          <p className="text-[#9ca3af] text-lg max-w-xl mx-auto">
            A complete AI-powered toolkit to track, analyze, and accelerate your
            competitive programming growth.
          </p>
        </motion.div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-white/8 bg-white/[0.03] p-6 hover:border-[#6366f1]/40 hover:bg-gradient-to-br hover:from-[#6366f1]/10 hover:to-[#8b5cf6]/5 transition-all duration-300 cursor-default shadow-lg hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]"
            >
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold mb-3">
            Up and running in 60 seconds
          </h2>
          <p className="text-[#9ca3af]">
            No complex setup. Just connect your usernames and go.
          </p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Create Account",
              desc: "Sign up with your email in seconds. No credit card required.",
            },
            {
              step: "02",
              title: "Connect Platforms",
              desc: "Link your LeetCode, Codeforces, and CodeChef usernames.",
            },
            {
              step: "03",
              title: "AI Analyzes You",
              desc: "AlgoPulse AI generates your readiness score, plan & insights instantly.",
            },
          ].map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-br from-white/[0.04] to-white/[0.01] p-6 hover:border-[#6366f1]/30 transition-all shadow-lg"
            >
              <div className="text-5xl font-black text-[#6366f1]/20 mb-3">
                {s.step}
              </div>
              <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
              <p className="text-sm text-[#9ca3af]">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto rounded-3xl border border-[#6366f1]/30 bg-gradient-to-br from-[#1e1b4b]/80 to-[#0f1117] p-12 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#6366f1]/10 to-transparent pointer-events-none rounded-3xl" />
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-[#6366f1]/10 rounded-full blur-3xl pointer-events-none" />
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4 relative z-10">
            Ready to pulse your algorithm career?
          </h2>
          <p className="text-[#9ca3af] mb-8 relative z-10 text-lg">
            Join developers using AlgoPulse AI to land FAANG internships and
            jobs.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-[#6366f1] hover:bg-[#5458e8] text-white font-bold px-10 py-4 rounded-xl text-lg transition-all hover:shadow-[0_0_40px_rgba(99,102,241,0.5)] hover:-translate-y-0.5 relative z-10"
          >
            Start Tracking Free →
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-sm text-[#6b7280] bg-gradient-to-r from-transparent via-[#6366f1]/5 to-transparent">
        <p>
          ⚡ AlgoPulse AI · Built for developers, by developers ·{" "}
          {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
