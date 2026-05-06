import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserIcon, TrophyIcon, ScaleIcon } from '@heroicons/react/24/outline';
import { profileService } from '../services/profileService';
import { Profile as ProfileType, GoalProgress } from '../types';
import WeightChart from '../components/charts/WeightChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  age: z.number().int().min(13).max(120),
  gender: z.enum(['MALE','FEMALE','OTHER']),
  height: z.number().positive(),
  weight: z.number().positive(),
  goalType: z.enum(['WEIGHT_LOSS','MUSCLE_GAIN','MAINTENANCE']),
  calorieGoal: z.number().int().min(500).max(10000),
  targetWeight: z.number().positive().nullable().optional(),
});

const weightSchema = z.object({
  weight: z.number().positive(),
  notes: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;
type WeightFormData = z.infer<typeof weightSchema>;

export default function Profile() {
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [goalProgress, setGoalProgress] = useState<GoalProgress | null>(null);
  const [weightHistory, setWeightHistory] = useState<{ date: string; weight: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const profileForm = useForm<ProfileFormData>({ resolver: zodResolver(profileSchema) });
  const weightForm = useForm<WeightFormData>({ resolver: zodResolver(weightSchema) });

  const loadData = async () => {
    setLoading(true);
    try {
      const [profileData, goalData, historyData] = await Promise.all([
        profileService.getProfile(),
        profileService.getGoalProgress(),
        profileService.getWeightHistory(30),
      ]);
      const p = profileData.profile;
      setProfile(p);
      setGoalProgress(goalData);
      setWeightHistory(historyData.map((w) => ({ date: w.date, weight: w.weight })));
      profileForm.reset({
        firstName: p.firstName, lastName: p.lastName, age: p.age,
        gender: p.gender, height: p.height, weight: p.weight,
        goalType: p.goalType, calorieGoal: p.calorieGoal, targetWeight: p.targetWeight,
      });
    } catch {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const onSaveProfile = async (data: ProfileFormData) => {
    setSaving(true);
    try {
      await profileService.updateProfile(data);
      toast.success('Profile updated');
      setEditMode(false);
      loadData();
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const onLogWeight = async (data: WeightFormData) => {
    try {
      await profileService.logWeight(data.weight, undefined, data.notes);
      toast.success('Weight logged');
      weightForm.reset();
      loadData();
    } catch {
      toast.error('Failed to log weight');
    }
  };

  if (loading) return <LoadingSpinner className="h-64" size="lg" />;
  if (!profile) return null;

  const bmi = profile.height > 0 ? (profile.weight / ((profile.height / 100) ** 2)).toFixed(1) : '—';
  const bmiCategory = parseFloat(bmi as string) < 18.5 ? 'Underweight' : parseFloat(bmi as string) < 25 ? 'Normal' : parseFloat(bmi as string) < 30 ? 'Overweight' : 'Obese';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-500 text-sm">Manage your personal info and goals</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center">
                <UserIcon className="w-7 h-7 text-primary-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">{profile.firstName} {profile.lastName}</h2>
                <p className="text-sm text-gray-500">{profile.goalType.replace('_', ' ')}</p>
              </div>
            </div>
            <button
              onClick={() => setEditMode(!editMode)}
              className={editMode ? 'btn-secondary' : 'btn-primary'}
            >
              {editMode ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editMode ? (
            <form onSubmit={profileForm.handleSubmit(onSaveProfile)}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">First Name</label>
                  <input {...profileForm.register('firstName')} className="input" />
                </div>
                <div>
                  <label className="label">Last Name</label>
                  <input {...profileForm.register('lastName')} className="input" />
                </div>
                <div>
                  <label className="label">Age</label>
                  <input {...profileForm.register('age', { valueAsNumber: true })} type="number" className="input" />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select {...profileForm.register('gender')} className="input">
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="label">Height (cm)</label>
                  <input {...profileForm.register('height', { valueAsNumber: true })} type="number" className="input" />
                </div>
                <div>
                  <label className="label">Weight (kg)</label>
                  <input {...profileForm.register('weight', { valueAsNumber: true })} type="number" step="0.1" className="input" />
                </div>
                <div>
                  <label className="label">Goal Type</label>
                  <select {...profileForm.register('goalType')} className="input">
                    <option value="WEIGHT_LOSS">Weight Loss</option>
                    <option value="MUSCLE_GAIN">Muscle Gain</option>
                    <option value="MAINTENANCE">Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="label">Calorie Goal</label>
                  <input {...profileForm.register('calorieGoal', { valueAsNumber: true })} type="number" className="input" />
                </div>
                <div>
                  <label className="label">Target Weight (kg)</label>
                  <input {...profileForm.register('targetWeight', { valueAsNumber: true })} type="number" step="0.1" className="input" />
                </div>
              </div>
              <button type="submit" disabled={saving} className="btn-primary mt-4">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: 'Age', value: `${profile.age} yrs` },
                { label: 'Gender', value: profile.gender },
                { label: 'Height', value: `${profile.height} cm` },
                { label: 'Weight', value: `${profile.weight} kg` },
                { label: 'BMI', value: bmi },
                { label: 'BMI Status', value: bmiCategory },
                { label: 'Calorie Goal', value: `${profile.calorieGoal} kcal` },
                { label: 'Target Weight', value: profile.targetWeight ? `${profile.targetWeight} kg` : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="font-semibold text-gray-900 mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Goal progress */}
        {goalProgress && (
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <TrophyIcon className="w-5 h-5 text-yellow-500" />
              <h3 className="font-semibold text-gray-900">Goal Progress</h3>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-semibold">{goalProgress.progressPercent}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className="bg-primary-600 h-3 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(goalProgress.progressPercent, 100)}%` }}
                  />
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Current</span>
                  <span className="font-medium">{goalProgress.currentWeight} kg</span>
                </div>
                {goalProgress.targetWeight && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Target</span>
                      <span className="font-medium">{goalProgress.targetWeight} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Remaining</span>
                      <span className="font-medium text-primary-600">{goalProgress.remainingKg} kg</span>
                    </div>
                    {goalProgress.estimatedDays && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Est. days</span>
                        <span className="font-medium">~{goalProgress.estimatedDays} days</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Log weight */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <ScaleIcon className="w-5 h-5 text-blue-500" />
          <h3 className="font-semibold text-gray-900">Log Today's Weight</h3>
        </div>
        <form onSubmit={weightForm.handleSubmit(onLogWeight)} className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[140px]">
            <input
              {...weightForm.register('weight', { valueAsNumber: true })}
              type="number"
              step="0.1"
              className="input"
              placeholder="Weight (kg)"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <input {...weightForm.register('notes')} className="input" placeholder="Notes (optional)" />
          </div>
          <button type="submit" className="btn-primary">Log</button>
        </form>
      </div>

      {/* Weight history chart */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Weight History (30 days)</h3>
        <WeightChart data={weightHistory} targetWeight={profile.targetWeight} />
      </div>
    </div>
  );
}
