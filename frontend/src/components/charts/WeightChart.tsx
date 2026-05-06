import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { format, parseISO } from 'date-fns';

interface WeightChartProps {
  data: { date: string; weight: number }[];
  targetWeight?: number | null;
}

export default function WeightChart({ data, targetWeight }: WeightChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        No weight history available
      </div>
    );
  }

  const formatted = data.map((d) => ({
    ...d,
    dateLabel: format(parseISO(d.date), 'MMM d'),
  }));

  const weights = data.map((d) => d.weight);
  const min = Math.floor(Math.min(...weights) - 2);
  const max = Math.ceil(Math.max(...weights) + 2);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={formatted} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="dateLabel" tick={{ fontSize: 11 }} />
        <YAxis domain={[min, max]} tick={{ fontSize: 11 }} unit="kg" />
        <Tooltip
          contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }}
          formatter={(v: number) => [`${v} kg`, 'Weight']}
        />
        {targetWeight && (
          <Area
            type="monotone"
            dataKey={() => targetWeight}
            stroke="#f97316"
            strokeDasharray="5 5"
            fill="none"
            strokeWidth={1.5}
          />
        )}
        <Area
          type="monotone"
          dataKey="weight"
          stroke="#22c55e"
          strokeWidth={2}
          fill="url(#weightGradient)"
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
