import { Tooltip } from 'react-tooltip';

function generateDays(count = 182) {
  const days = [];
  const today = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push({ date: d.toISOString().split('T')[0], count: 0 });
  }
  return days;
}

function getColor(count) {
  if (count === 0) return '#1e2130';
  if (count < 3) return '#312e81';
  if (count < 6) return '#4f46e5';
  if (count < 10) return '#7c6ff7';
  return '#a5b4fc';
}

export default function ActivityHeatmap({ data = [] }) {
  const days = generateDays(182);

  // merge real data
  const merged = days.map((d) => {
    const found = data.find((r) => r.date === d.date);
    return found ? { ...d, count: found.count } : d;
  });

  const weeks = [];
  for (let i = 0; i < merged.length; i += 7) {
    weeks.push(merged.slice(i, i + 7));
  }

  const total = merged.reduce((a, b) => a + b.count, 0);
  const active = merged.filter((d) => d.count > 0).length;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-400">Coding Activity</h3>
        <div className="flex gap-4 text-xs text-slate-500">
          <span><span className="text-white font-semibold">{total}</span> problems</span>
          <span><span className="text-white font-semibold">{active}</span> active days</span>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-2">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => (
              <div
                key={di}
                data-tooltip-id="heatmap-tip"
                data-tooltip-content={`${day.date}: ${day.count} solved`}
                className="w-3 h-3 rounded-sm cursor-pointer transition-transform hover:scale-125"
                style={{ background: getColor(day.count) }}
              />
            ))}
          </div>
        ))}
      </div>

      <Tooltip
        id="heatmap-tip"
        style={{ background: '#13151f', border: '1px solid #2a2f45', borderRadius: 8, fontSize: 12 }}
      />

      {/* Legend */}
      <div className="flex items-center gap-1 mt-3 justify-end">
        <span className="text-xs text-slate-600">Less</span>
        {['#1e2130', '#312e81', '#4f46e5', '#7c6ff7', '#a5b4fc'].map((c) => (
          <div key={c} className="w-3 h-3 rounded-sm" style={{ background: c }} />
        ))}
        <span className="text-xs text-slate-600">More</span>
      </div>
    </div>
  );
}