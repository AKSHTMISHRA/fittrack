import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { FireIcon } from '@heroicons/react/24/solid';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { registerUser, clearError } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'One uppercase letter')
    .regex(/[a-z]/, 'One lowercase letter')
    .regex(/[0-9]/, 'One number')
    .regex(/[@$!%*?&#]/, 'One special character'),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  age: z.number().min(13).max(120),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  height: z.number().positive(),
  weight: z.number().positive(),
  goalType: z.enum(['WEIGHT_LOSS', 'MUSCLE_GAIN', 'MAINTENANCE']),
  calorieGoal: z.number().min(500).max(10000),
  targetWeight: z.number().positive().optional(),
});

type FormData = z.infer<typeof schema>;

export default function Register() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useAppSelector((s) => s.auth);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { goalType: 'MAINTENANCE', calorieGoal: 2000 },
  });

  useEffect(() => { if (user) navigate('/dashboard'); }, [user, navigate]);
  useEffect(() => {
    if (error) { toast.error(error); dispatch(clearError()); }
  }, [error, dispatch]);

  const onSubmit = async (data: FormData) => {
    const result = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created!');
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-600 rounded-xl mb-3">
            <FireIcon className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Start your fitness journey today</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Account */}
              <div className="md:col-span-2">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 pb-2 border-b">Account Details</h3>
              </div>
              <div>
                <label className="label">Email</label>
                <input {...register('email')} type="email" className={`input ${errors.email ? 'input-error' : ''}`} placeholder="you@example.com" />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
              </div>
              <div>
                <label className="label">Password</label>
                <input {...register('password')} type="password" className={`input ${errors.password ? 'input-error' : ''}`} placeholder="Min 8 chars with special char" />
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
              </div>

              {/* Personal */}
              <div className="md:col-span-2">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 pb-2 border-b mt-2">Personal Info</h3>
              </div>
              <div>
                <label className="label">First Name</label>
                <input {...register('firstName')} className={`input ${errors.firstName ? 'input-error' : ''}`} />
                {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="label">Last Name</label>
                <input {...register('lastName')} className={`input ${errors.lastName ? 'input-error' : ''}`} />
              </div>
              <div>
                <label className="label">Age</label>
                <input {...register('age', { valueAsNumber: true })} type="number" className={`input ${errors.age ? 'input-error' : ''}`} />
                {errors.age && <p className="mt-1 text-xs text-red-500">{errors.age.message}</p>}
              </div>
              <div>
                <label className="label">Gender</label>
                <select {...register('gender')} className="input">
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="label">Height (cm)</label>
                <input {...register('height', { valueAsNumber: true })} type="number" className={`input ${errors.height ? 'input-error' : ''}`} placeholder="175" />
                {errors.height && <p className="mt-1 text-xs text-red-500">{errors.height.message}</p>}
              </div>
              <div>
                <label className="label">Weight (kg)</label>
                <input {...register('weight', { valueAsNumber: true })} type="number" step="0.1" className={`input ${errors.weight ? 'input-error' : ''}`} placeholder="70" />
                {errors.weight && <p className="mt-1 text-xs text-red-500">{errors.weight.message}</p>}
              </div>

              {/* Fitness */}
              <div className="md:col-span-2">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 pb-2 border-b mt-2">Fitness Goals</h3>
              </div>
              <div>
                <label className="label">Goal Type</label>
                <select {...register('goalType')} className="input">
                  <option value="WEIGHT_LOSS">Weight Loss</option>
                  <option value="MUSCLE_GAIN">Muscle Gain</option>
                  <option value="MAINTENANCE">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="label">Daily Calorie Goal</label>
                <input {...register('calorieGoal', { valueAsNumber: true })} type="number" className="input" />
              </div>
              <div>
                <label className="label">Target Weight (kg) <span className="text-gray-400 font-normal">(optional)</span></label>
                <input {...register('targetWeight', { valueAsNumber: true })} type="number" step="0.1" className="input" placeholder="Optional" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-6">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:text-primary-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
