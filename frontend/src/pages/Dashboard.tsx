import { useEffect, useState } from 'react';
import { FireIcon, BoltIcon, ScaleIcon, TrophyIcon } from '@heroicons/react/24/outline';
import { analyticsService } from '../services/analyticsService';
import { profileService } from '../services/profileService';
import { DashboardData, GoalProgress } from '../types';
import StatCard from '../components/common/StatCard';
import CalorieChart from '../components/charts/CalorieChart';
import MacroPieChart from '../components/charts/MacroPieChart';
import WeightChart from '../components/charts/WeightChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [goalProgress, setGoalProgress] = useState<GoalProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dash, goal] = await Promise.all([
          analyticsService.getDashboard(),
          profileService.getGoalProgress(),
        ]);
        setDashboard(dash);
        setGoalProgress(goal);
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner className="h-64" size="lg" />;
  if (!dashboard) return null;

  const { today, weekly, goal, weightHistory } = dashboard;
  const calorieProgressPct = Math.min((today.caloriesConsumed / today.calorieGoal) * 100, 120);
  const goalLabel = goal.type.replace('_', ' ');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">{format(new Date(), 'EEEE, MMMM d')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Calories Consumed"
          value={`${today.caloriesConsumed} kcal`}
          subtitle={`Goal: ${today.calorieGoal} kcal`}
          color="green"
          icon={<FireIcon className="w-5 h-5" />}
          progress={calorieProgressPct}
        />
        <StatCard
          title="Calories Burned"
          value={`${today.caloriesBurned} kcal`}
          subtitle="From exercise today"
          color="orange"
          icon={<BoltIcon className="w-5 h-5" />}
        />
        <StatCard
          title="Net Calories"
          value={`${today.netCalories} kcal`}
          subtitle={`Balance: ${today.calorieBalance > 0 ? '+' : ''}${today.calorieBalance} kcal`}
          color={today.netCalories <= today.calorieGoal ? 'blue' : 'red'}
          icon={<ScaleIcon className="w-5 h-5" />}
        />
        {goalProgress && (
          <StatCard
            title="Goal Progress"
            value={`${goalProgress.progressPercent}%`}
            subtitle={goalLabel}
            color="purple"
            icon={<TrophyIcon className="w-5 h-5" />}
            progress={goalProgress.progressPercent}
          />
        )}
      </div>

      {/* Macro bar */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Today's Macros</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Protein', value: today.macros.protein, color: 'bg-green-500', unit: 'g' },
            { label: 'Carbs', value: today.macros.carbs, color: 'bg-blue-500', unit: 'g' },
            { label: 'Fat', value: today.macros.fat, color: 'bg-orange-500', unit: 'g' },
          ].map(({ label, value, color, unit }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold text-gray-900">{value}{unit}</p>
              <div className="flex items-center gap-1 justify-center mt-1">
                <div className={`w-2 h-2 rounded-full ${color}`} />
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Weekly Calories</h2>
          <CalorieChart data={weekly.data} calorieGoal={goal.calorieGoal} />
        </div>
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Macro Distribution</h2>
          <MacroPieChart
            protein={today.macros.protein}
            carbs={today.macros.carbs}
            fat={today.macros.fat}
          />
        </div>
      </div>

      {/* Weight chart */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Weight History</h2>
        <WeightChart data={weightHistory} targetWeight={goal.targetWeight} />
        {goalProgress && goalProgress.targetWeight && (
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-600">
            <span>Current: <strong>{goalProgress.currentWeight} kg</strong></span>
            <span>Target: <strong>{goalProgress.targetWeight} kg</strong></span>
            <span>Remaining: <strong>{goalProgress.remainingKg} kg</strong></span>
            {goalProgress.estimatedDays && (
              <span>Est. completion: <strong>~{goalProgress.estimatedDays} days</strong></span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
