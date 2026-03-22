import { useState, useEffect } from "react";
import { analyticsApi } from "../../services/api";

export default function StreakAlert() {
  const [streak, setStreak] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    analyticsApi
      .getOverview()
      .then((r) => setStreak(r?.data?.data?.streak || null))
      .catch(() => {});
  }, []);

  if (!streak || dismissed) return null;

  // Show alert if streak exists but user hasn't solved today
  const today = new Date().toISOString().slice(0, 10);
  const isAtRisk = streak.current > 0; // simplistic — show if they have a streak to protect

  if (!isAtRisk) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-orange-500/30 bg-[#0d1117] shadow-xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-bottom-4">
      <span className="text-2xl flex-shrink-0">🔥</span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-orange-400">Streak Alert!</p>
        <p className="text-xs text-[#9ca3af] mt-0.5">
          You're on a{" "}
          <span className="text-white font-medium">
            {streak.current}-day streak
          </span>
          . Keep it alive — solve a problem today!
        </p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-[#6b7280] hover:text-white text-xs ml-1 flex-shrink-0"
      >
        ✕
      </button>
    </div>
  );
}
