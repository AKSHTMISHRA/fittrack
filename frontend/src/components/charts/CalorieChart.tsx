import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from 'recharts';
import { WeeklyDataPoint } from '../../types';
import { format, parseISO } from 'date-fns';

interface CalorieChartProps {
  data: WeeklyDataPoint[];
  calorieGoal: number;
}

export default function CalorieChart({ data }: CalorieChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    dateLabel: format(parseISO(d.date), 'EEE'),
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={formatted} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="dateLabel" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }}
          formatter={(value: number, name: string) => [
            `${Math.round(value)} kcal`,
            name === 'caloriesConsumed' ? 'Consumed'
              : name === 'caloriesBurned' ? 'Burned' : 'Net',
          ]}
        />
        <Legend
          formatter={(value) =>
            value === 'caloriesConsumed' ? 'Consumed'
              : value === 'caloriesBurned' ? 'Burned' : 'Net'
          }
        />
        <Line
          type="monotone"
          dataKey="caloriesConsumed"
          stroke="#22c55e"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
        <Line
          type="monotone"
          dataKey="caloriesBurned"
          stroke="#f97316"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
        <Line
          type="monotone"
          dataKey="netCalories"
          stroke="#6366f1"
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
