import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface MacroPieChartProps {
  protein: number;
  carbs: number;
  fat: number;
}

const COLORS = ['#22c55e', '#3b82f6', '#f97316'];

export default function MacroPieChart({ protein, carbs, fat }: MacroPieChartProps) {
  const data = [
    { name: 'Protein', value: Math.round(protein * 4), grams: Math.round(protein) },
    { name: 'Carbs', value: Math.round(carbs * 4), grams: Math.round(carbs) },
    { name: 'Fat', value: Math.round(fat * 9), grams: Math.round(fat) },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        No data yet today
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, name: string, props) => [
            `${props.payload.grams}g (${Math.round(value)} kcal)`,
            name,
          ]}
          contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }}
        />
        <Legend
          formatter={(value, entry) => `${value} (${((entry.payload as unknown) as { grams: number }).grams}g)`}
          iconType="circle"
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
