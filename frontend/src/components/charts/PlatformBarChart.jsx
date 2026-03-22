import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const COLORS = ["#f59e0b", "#3b82f6", "#8b5cf6"];

export default function PlatformBarChart({
  leetcode = 0,
  codeforces = 0,
  codechef = 0,
}) {
  const data = [
    { name: "LeetCode", value: leetcode },
    { name: "Codeforces", value: codeforces },
    { name: "CodeChef", value: codechef },
  ];

  return (
    <div className="card h-full">
      <h3 className="text-sm font-semibold text-slate-400 mb-4">
        Platform Comparison
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart
          data={data}
          margin={{ top: 0, right: 0, bottom: 0, left: -20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2130" />
          <XAxis dataKey="name" stroke="#475569" tick={{ fontSize: 11 }} />
          <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "#13151f",
              border: "1px solid #2a2f45",
              borderRadius: 8,
              fontSize: 12,
            }}
            itemStyle={{ color: "#e2e8f0" }}
            cursor={{ fill: "#ffffff08" }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
