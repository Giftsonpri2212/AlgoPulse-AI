import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';

export default function RatingTrendChart({ data = [] }) {
  const sample = data.length > 0 ? data : [
    { contest: 'R1', rating: 1200 },
    { contest: 'R2', rating: 1250 },
    { contest: 'R3', rating: 1230 },
    { contest: 'R4', rating: 1310 },
    { contest: 'R5', rating: 1400 },
    { contest: 'R6', rating: 1380 },
    { contest: 'R7', rating: 1450 },
  ];

  return (
    <div className="card h-full">
      <h3 className="text-sm font-semibold text-slate-400 mb-4">Contest Rating Trend</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={sample} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2130" />
          <XAxis dataKey="contest" stroke="#475569" tick={{ fontSize: 11 }} />
          <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: '#13151f', border: '1px solid #2a2f45', borderRadius: 8, fontSize: 12 }}
            itemStyle={{ color: '#e2e8f0' }}
          />
          <Line
            type="monotone"
            dataKey="rating"
            stroke="#7c6ff7"
            strokeWidth={2.5}
            dot={{ fill: '#7c6ff7', r: 4 }}
            activeDot={{ r: 6, fill: '#9d93f9' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}