import { useEffect, useMemo, useState } from "react";

function auditUI() {
  const cards = document.querySelectorAll(".card, .card-hover").length;
  const buttons = [...document.querySelectorAll("button")];
  const smallButtons = buttons.filter(
    (b) => b.getBoundingClientRect().height < 36,
  ).length;
  const hasOverflowX = document.documentElement.scrollWidth > window.innerWidth;
  const font = getComputedStyle(document.body).fontFamily || "";

  let score = 100;
  const issues = [];

  if (cards < 4) {
    score -= 15;
    issues.push("Few card surfaces");
  }
  if (smallButtons > 0) {
    score -= 20;
    issues.push("Small click targets");
  }
  if (hasOverflowX) {
    score -= 20;
    issues.push("Horizontal overflow");
  }
  if (!/Inter|Poppins/i.test(font)) {
    score -= 10;
    issues.push("Font not modern");
  }

  return { score: Math.max(score, 0), issues };
}

export default function DesignAuditBadge() {
  const [report, setReport] = useState({ score: 0, issues: [] });

  useEffect(() => {
    const run = () => setReport(auditUI());
    run();
    window.addEventListener("resize", run);
    return () => window.removeEventListener("resize", run);
  }, []);

  const tone = useMemo(() => {
    if (report.score >= 85) return "text-green-400";
    if (report.score >= 70) return "text-yellow-400";
    return "text-red-400";
  }, [report.score]);

  return (
    <div className="text-xs text-slate-500">
      UI Audit: <span className={tone}>{report.score}/100</span>
      {report.issues.length > 0 ? ` • ${report.issues[0]}` : " • Looks good"}
    </div>
  );
}
