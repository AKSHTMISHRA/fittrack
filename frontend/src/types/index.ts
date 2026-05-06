export interface User {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface Profile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  age: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  height: number;
  weight: number;
  goalType: 'WEIGHT_LOSS' | 'MUSCLE_GAIN' | 'MAINTENANCE';
  calorieGoal: number;
  targetWeight?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface FoodEntry {
  id: string;
  userId: string;
  date: string;
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  quantity: number;
  unit: string;
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK' | 'OTHER';
  createdAt: string;
}

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  count: number;
}

export interface ExercisePlan {
  id: string;
  userId: string;
  dayOfWeek: DayOfWeek;
  exerciseName: string;
  type: ExerciseType;
  duration: number;
  sets?: number;
  reps?: number;
  weight?: number;
  notes?: string;
  createdAt: string;
}

export interface ExerciseLog {
  id: string;
  userId: string;
  date: string;
  exerciseName: string;
  type: ExerciseType;
  duration: number;
  caloriesBurned: number;
  sets?: number;
  reps?: number;
  weight?: number;
  notes?: string;
  createdAt: string;
}

export interface WeightLog {
  id: string;
  weight: number;
  date: string;
  notes?: string;
}

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
export type ExerciseType = 'CARDIO' | 'STRENGTH' | 'FLEXIBILITY' | 'HIIT' | 'OTHER';
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK' | 'OTHER';

export interface DashboardData {
  today: {
    caloriesConsumed: number;
    caloriesBurned: number;
    netCalories: number;
    calorieBalance: number;
    calorieGoal: number;
    macros: { protein: number; carbs: number; fat: number };
  };
  weekly: {
    data: WeeklyDataPoint[];
    avgCaloriesConsumed: number;
    avgCaloriesBurned: number;
  };
  goal: {
    type: string;
    calorieGoal: number;
    currentWeight: number;
    targetWeight?: number | null;
  };
  weightHistory: { date: string; weight: number }[];
}

export interface WeeklyDataPoint {
  date: string;
  caloriesConsumed: number;
  caloriesBurned: number;
  netCalories: number;
  protein: number;
  carbs: number;
  fat: number;
  exerciseDuration: number;
}

export interface GoalProgress {
  currentWeight: number;
  targetWeight?: number | null;
  startWeight: number;
  progressPercent: number;
  remainingKg: number;
  goalType: string;
  estimatedDays?: number | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
