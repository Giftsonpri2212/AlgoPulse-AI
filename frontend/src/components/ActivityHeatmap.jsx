import { useMemo } from "react";

const CELL = 11;
const GAP = 2;
const MONTH_GAP = 10; // extra px gap between months
const DAYS_IN_WEEK = 7;
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getColor(count, isLight) {
  if (!count) return isLight ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.06)";
  if (count < 2) return "#166534";
  if (count < 4) return "#16a34a";
  if (count < 6) return "#22c55e";
  return "#4ade80";
}

/**
 * Builds an array of month-column-groups.
 * Each group = { monthLabel, xOffset, weeks: [[ dayObj | null ] × 7] }
 */
function buildMonthGroups(values, endDate) {
  const dateMap = {};
  values.forEach((v) => {
    if (v?.date) dateMap[v.date] = v;
  });

  // 365 days back from endDate
  const days = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      date: key,
      ...(dateMap[key] || { count: 0, lc: 0, cf: 0 }),
      dow: d.getDay(),
    });
  }

  // Group into months
  const byMonth = {};
  days.forEach((day) => {
    const month = day.date.slice(0, 7); // "2025-03"
    if (!byMonth[month]) byMonth[month] = [];
    byMonth[month].push(day);
  });

  const monthKeys = Object.keys(byMonth).sort();

  // Build groups with week columns per month
  const groups = monthKeys.map((monthKey) => {
    const monthDays = byMonth[monthKey];
    const weeks = [];
    let week = new Array(7).fill(null);

    monthDays.forEach((day) => {
      week[day.dow] = day;
      if (day.dow === 6) {
        weeks.push(week);
        week = new Array(7).fill(null);
      }
    });
    // flush partial week
    if (week.some((d) => d !== null)) weeks.push(week);

    const [yr, mo] = monthKey.split("-");
    return {
      label: `${MONTH_NAMES[parseInt(mo, 10) - 1]} ${yr.slice(2)}`,
      weeks,
    };
  });

  // Compute cumulative x offsets
  let x = 28; // left margin for day labels
  const positioned = groups.map((g) => {
    const result = { ...g, xOffset: x };
    x += g.weeks.length * (CELL + GAP) + MONTH_GAP;
    return result;
  });

  return { groups: positioned, totalWidth: x };
}

export default function ActivityHeatmap({ values = [], onDayClick }) {
  const endDate = new Date();
  const isLight = !document.documentElement.classList.contains("dark");
  const { groups, totalWidth } = useMemo(
    () => buildMonthGroups(values, endDate),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values],
  );

  const svgHeight = DAYS_IN_WEEK * (CELL + GAP) + 24;
  const textColor = isLight ? "#94a3b8" : "#4b5563";
  const labelColor = isLight ? "#64748b" : "#6b7280";

  return (
    <div className="overflow-x-auto pb-1">
      <svg width={totalWidth} height={svgHeight} style={{ display: "block" }}>
        {/* Day-of-week labels */}
        {DAY_LABELS.map((label, i) =>
          label ? (
            <text
              key={i}
              x={20}
              y={22 + i * (CELL + GAP) + CELL / 2}
              fill={textColor}
              fontSize={8}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {label}
            </text>
          ) : null,
        )}

        {groups.map(({ label, xOffset, weeks }) => (
          <g key={label}>
            {/* Month label */}
            <text
              x={xOffset + (weeks.length * (CELL + GAP)) / 2}
              y={11}
              fill={labelColor}
              fontSize={9}
              textAnchor="middle"
            >
              {label}
            </text>

            {/* Week columns */}
            {weeks.map((week, wi) =>
              week.map((day, di) => {
                if (!day) return null;
                const cx = xOffset + wi * (CELL + GAP);
                const cy = 20 + di * (CELL + GAP);
                return (
                  <rect
                    key={day.date}
                    x={cx}
                    y={cy}
                    width={CELL}
                    height={CELL}
                    rx={2}
                    ry={2}
                    fill={getColor(day.count, isLight)}
                    style={{
                      cursor: day.count > 0 ? "pointer" : "default",
                      transition: "opacity 0.15s",
                    }}
                    onClick={() => onDayClick?.(day.count > 0 ? day : null)}
                    onMouseEnter={(e) => {
                      e.target.style.opacity = "0.75";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.opacity = "1";
                    }}
                  >
                    <title>
                      {day.date}
                      {day.count > 0
                        ? `: ${day.count} submission${day.count !== 1 ? "s" : ""}${day.lc > 0 ? ` · LC ${day.lc}` : ""}${day.cf > 0 ? ` · CF ${day.cf}` : ""}`
                        : ": No activity"}
                    </title>
                  </rect>
                );
              }),
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
