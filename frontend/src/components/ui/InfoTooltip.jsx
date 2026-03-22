/**
 * InfoTooltip — hover the ? button to see what a metric means.
 * Usage: <InfoTooltip text="What this value means" />
 */
export default function InfoTooltip({ text }) {
  return (
    <span className="relative group inline-flex items-center ml-1.5 cursor-help align-middle">
      <span className="w-[15px] h-[15px] flex items-center justify-center rounded-full border border-[#374151] bg-[#1f2937] text-[10px] font-bold text-[#9ca3af] group-hover:border-[#6366f1] group-hover:text-white transition-colors select-none">
        ?
      </span>
      <span
        className="
        pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-50
        w-64 rounded-xl border border-white/10 bg-[#111827] px-3.5 py-2.5 text-xs text-[#d1d5db]
        leading-relaxed shadow-2xl whitespace-pre-line
        opacity-0 group-hover:opacity-100 transition-opacity duration-150
      "
      >
        {text}
        <span className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[5px] border-l-transparent border-r-transparent border-t-[#111827]" />
      </span>
    </span>
  );
}
