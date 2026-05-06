import { useEffect, useState } from 'react';
import { analyticsService } from '../services/analyticsService';
import { WeeklyDataPoint } from '../types';
import CalorieChart from '../components/charts/CalorieChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { format, parseISO } from 'date-fns';

interface WeeklyAnalytics {
  days: WeeklyDataPoint[];
  summary: {
    totalCaloriesConsumed: number;
    totalCaloriesBurned: number;
    netCalories: number;
    avgNetCalories: number;
    goalDeviation: number;
    calorieGoal: number;
  };
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<WeeklyAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await analyticsService.getWeeklyAnalytics();
        setAnalytics(data);
      } catch {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner className="h-64" size="lg" />;
  if (!analytics) return null;

  const { days, summary } = analytics;
  const formattedDays = days.map((d) => ({
    ...d,
    dateLabel: format(parseISO(d.date), 'EEE'),
  }));

  const deviationColor = summary.goalDeviation > 200 ? 'text-red-600' : summary.goalDeviation < -200 ? 'text-blue-600' : 'text-green-600';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm">Your past 7 days at a glance</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Consumed', value: `${summary.totalCaloriesConsumed.toLocaleString()} kcal`, color: 'text-green-600' },
          { label: 'Total Burned', value: `${summary.totalCaloriesBurned.toLocaleString()} kcal`, color: 'text-orange-600' },
          { label: 'Avg Daily Net', value: `${summary.avgNetCalories} kcal`, color: 'text-blue-600' },
          { label: 'Goal Deviation', value: `${summary.goalDeviation > 0 ? '+' : ''}${summary.goalDeviation} kcal/day`, color: deviationColor },
        ].map(({ label, value, color }) => (
          <div key={label} className="card">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className={`text-lg font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Calorie trend */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Weekly Calorie Trend</h2>
        <CalorieChart data={days} calorieGoal={summary.calorieGoal} />
      </div>

      {/* Macro bar */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Daily Macro Breakdown (g)</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={formattedDays} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="dateLabel" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }}
              formatter={(v: number, name: string) => [`${v}g`, name]}
            />
            <Legend />
            <Bar dataKey="protein" fill="#22c55e" radius={[4, 4, 0, 0]} name="Protein" />
            <Bar dataKey="carbs" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Carbs" />
            <Bar dataKey="fat" fill="#f97316" radius={[4, 4, 0, 0]} name="Fat" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Exercise duration */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Daily Exercise Duration (min)</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={formattedDays} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="dateLabel" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 12 }}
              formatter={(v: number) => [`${v} min`, 'Duration']}
            />
            <Bar dataKey="exerciseDuration" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Duration (min)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Daily table */}
      <div className="card overflow-x-auto">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Daily Breakdown</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              {['Date', 'Consumed', 'Burned', 'Net', 'Protein', 'Carbs', 'Fat', 'Exercise'].map((h) => (
                <th key={h} className="text-left py-2 px-3 text-xs font-medium text-gray-500 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2.5 px-3 font-medium text-gray-800">{format(parseISO(d.date), 'EEE, MMM d')}</td>
                <td className="py-2.5 px-3">{d.caloriesConsumed}</td>
                <td className="py-2.5 px-3">{d.caloriesBurned}</td>
                <td className={`py-2.5 px-3 font-semibold ${d.netCalories > summary.calorieGoal ? 'text-red-600' : 'text-green-600'}`}>
                  {d.netCalories}
                </td>
                <td className="py-2.5 px-3 text-green-700">{d.protein}g</td>
                <td className="py-2.5 px-3 text-blue-700">{d.carbs}g</td>
                <td className="py-2.5 px-3 text-orange-700">{d.fat}g</td>
                <td className="py-2.5 px-3 text-purple-700">{d.exerciseDuration}min</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
