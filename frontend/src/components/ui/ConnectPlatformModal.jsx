import { useEffect, useState } from "react";

export default function ConnectPlatformModal({
  open,
  platform,
  loading = false,
  onClose,
  onSubmit,
}) {
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (open) setUsername("");
  }, [open, platform]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#111827] shadow-2xl p-5">
        <h3 className="text-lg font-semibold text-[#e5e7eb]">Connect {platform}</h3>
        <p className="text-sm text-[#9ca3af] mt-1">
          Enter your {platform} username.
        </p>

        <input
          autoFocus
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && username.trim()) onSubmit(username.trim());
          }}
          placeholder={`${platform} username`}
          className="mt-4 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[#e5e7eb] outline-none focus:border-[#6366f1]/60"
        />

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-white/10 text-[#9ca3af] hover:text-[#e5e7eb]"
          >
            Cancel
          </button>
          <button
            disabled={!username.trim() || loading}
            onClick={() => onSubmit(username.trim())}
            className="px-4 py-2 rounded-lg bg-[#6366f1] text-white disabled:opacity-50"
          >
            {loading ? "Connecting..." : "Connect"}
          </button>
        </div>
      </div>
    </div>
  );
}