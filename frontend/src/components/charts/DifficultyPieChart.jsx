import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

export default function DifficultyPieChart({ easy = 0, medium = 0, hard = 0 }) {
  const total = easy + medium + hard;
  const data = [
    {
      name: "Easy",
      value: easy,
      pct: total ? Math.round((easy / total) * 100) : 0,
    },
    {
      name: "Medium",
      value: medium,
      pct: total ? Math.round((medium / total) * 100) : 0,
    },
    {
      name: "Hard",
      value: hard,
      pct: total ? Math.round((hard / total) * 100) : 0,
    },
  ];

  return (
    <div className="card h-full">
      <h3 className="text-sm font-semibold text-slate-400 mb-4">
        Difficulty Distribution
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            dataKey="value"
            paddingAngle={3}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#13151f",
              border: "1px solid #2a2f45",
              borderRadius: 8,
              fontSize: 12,
            }}
            itemStyle={{ color: "#e2e8f0" }}
            formatter={(val, name, props) => [
              `${val} (${props.payload.pct}%)`,
              name,
            ]}
          />
          <Legend
            formatter={(value) => (
              <span style={{ color: "#94a3b8", fontSize: 12 }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* center label */}
      <div className="flex justify-center gap-4 mt-2">
        {data.map((d, i) => (
          <div key={d.name} className="flex flex-col items-center">
            <span style={{ color: COLORS[i] }} className="text-lg font-bold">
              {d.value}
            </span>
            <span className="text-slate-500 text-xs">{d.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
