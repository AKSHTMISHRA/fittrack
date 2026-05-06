import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlusIcon, TrashIcon, FireIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { foodService } from '../services/foodService';
import { FoodEntry, MacroTotals, MealType } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const schema = z.object({
  foodName: z.string().min(1, 'Food name required'),
  calories: z.number().nonnegative(),
  protein: z.number().nonnegative().default(0),
  carbs: z.number().nonnegative().default(0),
  fat: z.number().nonnegative().default(0),
  quantity: z.number().positive().default(1),
  unit: z.string().default('serving'),
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK', 'OTHER']),
});

type FormData = z.infer<typeof schema>;

const MEAL_GROUPS: { type: MealType; label: string; color: string }[] = [
  { type: 'BREAKFAST', label: 'Breakfast', color: 'bg-yellow-50 border-yellow-200' },
  { type: 'LUNCH', label: 'Lunch', color: 'bg-green-50 border-green-200' },
  { type: 'DINNER', label: 'Dinner', color: 'bg-blue-50 border-blue-200' },
  { type: 'SNACK', label: 'Snack', color: 'bg-purple-50 border-purple-200' },
  { type: 'OTHER', label: 'Other', color: 'bg-gray-50 border-gray-200' },
];

export default function FoodTracker() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [totals, setTotals] = useState<MacroTotals>({ calories: 0, protein: 0, carbs: 0, fat: 0, count: 0 });
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { quantity: 1, unit: 'serving', mealType: 'OTHER', protein: 0, carbs: 0, fat: 0 },
  });

  const loadEntries = async () => {
    setLoading(true);
    try {
      const data = await foodService.getEntries(date);
      setEntries(data.entries);
      setTotals(data.totals);
    } catch {
      toast.error('Failed to load food entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEntries(); }, [date]);

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      await foodService.addEntry({ ...data, date });
      toast.success('Food entry added');
      reset();
      setShowForm(false);
      loadEntries();
    } catch {
      toast.error('Failed to add food entry');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await foodService.deleteEntry(id);
      toast.success('Entry deleted');
      loadEntries();
    } catch {
      toast.error('Failed to delete entry');
    }
  };

  const grouped = MEAL_GROUPS.map((g) => ({
    ...g,
    items: entries.filter((e) => e.mealType === g.type),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Food Tracker</h1>
          <p className="text-gray-500 text-sm">Track your daily nutrition</p>
        </div>
        <div className="sm:ml-auto flex gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input w-auto"
          />
          <button onClick={() => setShowForm(!showForm)} className="btn-primary gap-2">
            <PlusIcon className="w-4 h-4" />
            Add Food
          </button>
        </div>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Calories', value: `${Math.round(totals.calories)} kcal`, color: 'text-orange-600' },
          { label: 'Protein', value: `${Math.round(totals.protein)}g`, color: 'text-green-600' },
          { label: 'Carbs', value: `${Math.round(totals.carbs)}g`, color: 'text-blue-600' },
          { label: 'Fat', value: `${Math.round(totals.fat)}g`, color: 'text-yellow-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card text-center py-4">
            <p className={`text-xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Add form */}
      {showForm && (
        <div className="card border-primary-200 border">
          <h3 className="font-semibold text-gray-900 mb-4">Add Food Entry</h3>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="label">Food Name</label>
                <input {...register('foodName')} className={`input ${errors.foodName ? 'input-error' : ''}`} placeholder="e.g., Chicken Breast" />
                {errors.foodName && <p className="mt-1 text-xs text-red-500">{errors.foodName.message}</p>}
              </div>
              <div>
                <label className="label">Calories (kcal)</label>
                <input {...register('calories', { valueAsNumber: true })} type="number" className="input" />
              </div>
              <div>
                <label className="label">Meal Type</label>
                <select {...register('mealType')} className="input">
                  {MEAL_GROUPS.map((g) => (
                    <option key={g.type} value={g.type}>{g.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Protein (g)</label>
                <input {...register('protein', { valueAsNumber: true })} type="number" step="0.1" className="input" />
              </div>
              <div>
                <label className="label">Carbs (g)</label>
                <input {...register('carbs', { valueAsNumber: true })} type="number" step="0.1" className="input" />
              </div>
              <div>
                <label className="label">Fat (g)</label>
                <input {...register('fat', { valueAsNumber: true })} type="number" step="0.1" className="input" />
              </div>
              <div>
                <label className="label">Quantity</label>
                <input {...register('quantity', { valueAsNumber: true })} type="number" step="0.1" className="input" />
              </div>
              <div>
                <label className="label">Unit</label>
                <input {...register('unit')} className="input" placeholder="serving, g, ml..." />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Adding...' : 'Add Entry'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Entries */}
      {loading ? (
        <LoadingSpinner className="h-32" />
      ) : entries.length === 0 ? (
        <div className="card text-center py-12">
          <FireIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No food entries for this date</p>
          <button onClick={() => setShowForm(true)} className="btn-primary mt-4">
            Add your first meal
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(({ type, label, color, items }) => (
            <div key={type} className={`rounded-xl border p-4 ${color}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800">{label}</h3>
                <span className="text-sm text-gray-500">
                  {Math.round(items.reduce((s, i) => s + i.calories, 0))} kcal
                </span>
              </div>
              <div className="space-y-2">
                {items.map((entry) => (
                  <div key={entry.id} className="bg-white rounded-lg px-4 py-3 flex items-center justify-between shadow-sm">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{entry.foodName}</p>
                      <p className="text-xs text-gray-500">
                        {entry.quantity} {entry.unit} · P:{entry.protein}g C:{entry.carbs}g F:{entry.fat}g
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-gray-700">{Math.round(entry.calories)} kcal</span>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
