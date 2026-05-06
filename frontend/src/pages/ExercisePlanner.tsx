import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlusIcon, TrashIcon, BoltIcon, ClockIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { exerciseService } from '../services/exerciseService';
import { ExercisePlan, ExerciseLog, DayOfWeek, ExerciseType } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const planSchema = z.object({
  dayOfWeek: z.enum(['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']),
  exerciseName: z.string().min(1),
  type: z.enum(['CARDIO','STRENGTH','FLEXIBILITY','HIIT','OTHER']),
  duration: z.number().int().positive(),
  sets: z.number().int().positive().optional(),
  reps: z.number().int().positive().optional(),
  weight: z.number().positive().optional(),
  notes: z.string().optional(),
});

const logSchema = z.object({
  exerciseName: z.string().min(1),
  type: z.enum(['CARDIO','STRENGTH','FLEXIBILITY','HIIT','OTHER']),
  duration: z.number().int().positive(),
  caloriesBurned: z.number().nonnegative(),
  sets: z.number().int().positive().optional(),
  reps: z.number().int().positive().optional(),
  notes: z.string().optional(),
});

type PlanFormData = z.infer<typeof planSchema>;
type LogFormData = z.infer<typeof logSchema>;

const DAYS: DayOfWeek[] = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const TYPE_COLORS: Record<ExerciseType, string> = {
  CARDIO: 'badge-blue', STRENGTH: 'badge-green',
  FLEXIBILITY: 'badge-yellow', HIIT: 'badge-red', OTHER: 'bg-gray-100 text-gray-700 badge',
};

export default function ExercisePlanner() {
  const [activeTab, setActiveTab] = useState<'plan' | 'log'>('plan');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [logs, setLogs] = useState<ExerciseLog[]>([]);
  const [totalBurned, setTotalBurned] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [showLogForm, setShowLogForm] = useState(false);

  const planForm = useForm<PlanFormData>({
    resolver: zodResolver(planSchema),
    defaultValues: { dayOfWeek: 'MONDAY', type: 'CARDIO', duration: 30 },
  });
  const logForm = useForm<LogFormData>({
    resolver: zodResolver(logSchema),
    defaultValues: { type: 'CARDIO', duration: 30, caloriesBurned: 0 },
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [planData, logData] = await Promise.all([
        exerciseService.getPlans(),
        exerciseService.getLogs(date),
      ]);
      setPlans(planData);
      setLogs(logData.logs);
      setTotalBurned(logData.totalCaloriesBurned);
    } catch {
      toast.error('Failed to load exercise data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [date]);

  const onAddPlan = async (data: PlanFormData) => {
    try {
      await exerciseService.createPlan(data);
      toast.success('Exercise plan created');
      planForm.reset();
      setShowPlanForm(false);
      loadData();
    } catch {
      toast.error('Failed to create plan');
    }
  };

  const onLogExercise = async (data: LogFormData) => {
    try {
      await exerciseService.logExercise({ ...data, date });
      toast.success('Exercise logged');
      logForm.reset();
      setShowLogForm(false);
      loadData();
    } catch {
      toast.error('Failed to log exercise');
    }
  };

  const deletePlan = async (id: string) => {
    try {
      await exerciseService.deletePlan(id);
      toast.success('Plan deleted');
      loadData();
    } catch {
      toast.error('Failed to delete plan');
    }
  };

  const deleteLog = async (id: string) => {
    try {
      await exerciseService.deleteLog(id);
      toast.success('Log deleted');
      loadData();
    } catch {
      toast.error('Failed to delete log');
    }
  };

  const plansByDay = DAYS.map((day) => ({
    day,
    items: plans.filter((p) => p.dayOfWeek === day),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exercise Planner</h1>
          <p className="text-gray-500 text-sm">Plan and track your workouts</p>
        </div>
        <div className="sm:ml-auto flex gap-3 flex-wrap">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input w-auto" />
          <button onClick={() => { setShowPlanForm(!showPlanForm); setShowLogForm(false); }} className="btn-secondary gap-2">
            <PlusIcon className="w-4 h-4" />Plan
          </button>
          <button onClick={() => { setShowLogForm(!showLogForm); setShowPlanForm(false); }} className="btn-primary gap-2">
            <BoltIcon className="w-4 h-4" />Log
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card text-center py-4">
          <p className="text-2xl font-bold text-orange-600">{Math.round(totalBurned)} kcal</p>
          <p className="text-xs text-gray-500 mt-1">Burned Today</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-2xl font-bold text-blue-600">{logs.reduce((s, l) => s + l.duration, 0)} min</p>
          <p className="text-xs text-gray-500 mt-1">Active Today</p>
        </div>
      </div>

      {/* Plan Form */}
      {showPlanForm && (
        <div className="card border-blue-200 border">
          <h3 className="font-semibold text-gray-900 mb-4">Add to Weekly Plan</h3>
          <form onSubmit={planForm.handleSubmit(onAddPlan)}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="label">Day</label>
                <select {...planForm.register('dayOfWeek')} className="input">
                  {DAYS.map((d) => <option key={d} value={d}>{d.charAt(0) + d.slice(1).toLowerCase()}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Exercise Name</label>
                <input {...planForm.register('exerciseName')} className="input" placeholder="e.g., Running" />
              </div>
              <div>
                <label className="label">Type</label>
                <select {...planForm.register('type')} className="input">
                  {['CARDIO','STRENGTH','FLEXIBILITY','HIIT','OTHER'].map((t) => (
                    <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Duration (min)</label>
                <input {...planForm.register('duration', { valueAsNumber: true })} type="number" className="input" />
              </div>
              <div>
                <label className="label">Sets (optional)</label>
                <input {...planForm.register('sets', { valueAsNumber: true })} type="number" className="input" />
              </div>
              <div>
                <label className="label">Reps (optional)</label>
                <input {...planForm.register('reps', { valueAsNumber: true })} type="number" className="input" />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button type="submit" className="btn-primary">Add to Plan</button>
              <button type="button" onClick={() => setShowPlanForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Log Form */}
      {showLogForm && (
        <div className="card border-primary-200 border">
          <h3 className="font-semibold text-gray-900 mb-4">Log Exercise for {date}</h3>
          <form onSubmit={logForm.handleSubmit(onLogExercise)}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="label">Exercise Name</label>
                <input {...logForm.register('exerciseName')} className="input" placeholder="e.g., Running" />
              </div>
              <div>
                <label className="label">Type</label>
                <select {...logForm.register('type')} className="input">
                  {['CARDIO','STRENGTH','FLEXIBILITY','HIIT','OTHER'].map((t) => (
                    <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Duration (min)</label>
                <input {...logForm.register('duration', { valueAsNumber: true })} type="number" className="input" />
              </div>
              <div>
                <label className="label">Calories Burned</label>
                <input {...logForm.register('caloriesBurned', { valueAsNumber: true })} type="number" className="input" />
              </div>
              <div>
                <label className="label">Sets (optional)</label>
                <input {...logForm.register('sets', { valueAsNumber: true })} type="number" className="input" />
              </div>
              <div>
                <label className="label">Reps (optional)</label>
                <input {...logForm.register('reps', { valueAsNumber: true })} type="number" className="input" />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button type="submit" className="btn-primary">Log Exercise</button>
              <button type="button" onClick={() => setShowLogForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(['plan', 'log'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeTab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'plan' ? 'Weekly Plan' : 'Today\'s Log'}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner className="h-32" />
      ) : activeTab === 'plan' ? (
        plansByDay.length === 0 ? (
          <div className="card text-center py-12">
            <BoltIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No exercise plan yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {plansByDay.map(({ day, items }) => (
              <div key={day} className="card">
                <h3 className="font-semibold text-gray-800 mb-3 capitalize">
                  {day.charAt(0) + day.slice(1).toLowerCase()}
                </h3>
                <div className="space-y-2">
                  {items.map((plan) => (
                    <div key={plan.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className={TYPE_COLORS[plan.type]}>{plan.type}</span>
                        <div>
                          <p className="font-medium text-sm text-gray-900">{plan.exerciseName}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <ClockIcon className="w-3 h-3" />
                            {plan.duration} min
                            {plan.sets && ` · ${plan.sets}×${plan.reps || '?'}`}
                          </p>
                        </div>
                      </div>
                      <button onClick={() => deletePlan(plan.id)} className="text-red-400 hover:text-red-600">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        logs.length === 0 ? (
          <div className="card text-center py-12">
            <BoltIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No exercises logged for this date</p>
          </div>
        ) : (
          <div className="card">
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className={TYPE_COLORS[log.type]}>{log.type}</span>
                    <div>
                      <p className="font-medium text-sm text-gray-900">{log.exerciseName}</p>
                      <p className="text-xs text-gray-500">
                        {log.duration} min · {Math.round(log.caloriesBurned)} kcal burned
                      </p>
                    </div>
                  </div>
                  <button onClick={() => deleteLog(log.id)} className="text-red-400 hover:text-red-600">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}
