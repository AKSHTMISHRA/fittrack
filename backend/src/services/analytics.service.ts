import { FoodRepository } from '../repositories/food.repository';
import { ExerciseRepository } from '../repositories/exercise.repository';
import { ProfileRepository } from '../repositories/profile.repository';
import { NotFoundError } from '../utils/errors';

export class AnalyticsService {
  private foodRepo: FoodRepository;
  private exerciseRepo: ExerciseRepository;
  private profileRepo: ProfileRepository;

  constructor() {
    this.foodRepo = new FoodRepository();
    this.exerciseRepo = new ExerciseRepository();
    this.profileRepo = new ProfileRepository();
  }

  async getDashboardSummary(userId: string) {
    const today = new Date();
    const profile = await this.profileRepo.findByUserId(userId);
    if (!profile) throw new NotFoundError('Profile');

    const [todayFood, todayBurned, weeklyFood, weeklyExercise, weightHistory] = await Promise.all([
      this.foodRepo.getDailyTotals(userId, today),
      this.exerciseRepo.getDailyCaloriesBurned(userId, today),
      this.foodRepo.getWeeklyTotals(userId, 7),
      this.exerciseRepo.getWeeklyCaloriesBurned(userId, 7),
      this.profileRepo.getWeightHistory(userId, 30),
    ]);

    const netCalories = todayFood.calories - todayBurned;
    const calorieBalance = profile.calorieGoal - netCalories;

    // Merge weekly data
    const weeklyData = this.mergeWeeklyData(weeklyFood, weeklyExercise, 7);

    // Weekly averages
    const weeklyAvgCalories =
      weeklyFood.reduce((sum, d) => sum + (d._sum.calories ?? 0), 0) /
      Math.max(weeklyFood.length, 1);

    const weeklyAvgBurned =
      weeklyExercise.reduce((sum, d) => sum + (d._sum.caloriesBurned ?? 0), 0) /
      Math.max(weeklyExercise.length, 1);

    return {
      today: {
        caloriesConsumed: Math.round(todayFood.calories),
        caloriesBurned: Math.round(todayBurned),
        netCalories: Math.round(netCalories),
        calorieBalance: Math.round(calorieBalance),
        calorieGoal: profile.calorieGoal,
        macros: {
          protein: Math.round(todayFood.protein),
          carbs: Math.round(todayFood.carbs),
          fat: Math.round(todayFood.fat),
        },
      },
      weekly: {
        data: weeklyData,
        avgCaloriesConsumed: Math.round(weeklyAvgCalories),
        avgCaloriesBurned: Math.round(weeklyAvgBurned),
      },
      goal: {
        type: profile.goalType,
        calorieGoal: profile.calorieGoal,
        currentWeight: profile.weight,
        targetWeight: profile.targetWeight,
      },
      weightHistory: weightHistory.map((w) => ({
        date: w.date,
        weight: w.weight,
      })),
    };
  }

  async getWeeklyAnalytics(userId: string) {
    const profile = await this.profileRepo.findByUserId(userId);
    if (!profile) throw new NotFoundError('Profile');

    const [weeklyFood, weeklyExercise] = await Promise.all([
      this.foodRepo.getWeeklyTotals(userId, 7),
      this.exerciseRepo.getWeeklyCaloriesBurned(userId, 7),
    ]);

    const merged = this.mergeWeeklyData(weeklyFood, weeklyExercise, 7);

    const totalCaloriesConsumed = merged.reduce((sum, d) => sum + d.caloriesConsumed, 0);
    const totalCaloriesBurned = merged.reduce((sum, d) => sum + d.caloriesBurned, 0);
    const avgNetCalories = (totalCaloriesConsumed - totalCaloriesBurned) / 7;
    const goalDeviation = avgNetCalories - profile.calorieGoal;

    return {
      days: merged,
      summary: {
        totalCaloriesConsumed: Math.round(totalCaloriesConsumed),
        totalCaloriesBurned: Math.round(totalCaloriesBurned),
        netCalories: Math.round(totalCaloriesConsumed - totalCaloriesBurned),
        avgNetCalories: Math.round(avgNetCalories),
        goalDeviation: Math.round(goalDeviation),
        calorieGoal: profile.calorieGoal,
      },
    };
  }

  private mergeWeeklyData(
    foodData: Array<{ date: Date; _sum: { calories?: number | null; protein?: number | null; carbs?: number | null; fat?: number | null } }>,
    exerciseData: Array<{ date: Date; _sum: { caloriesBurned?: number | null; duration?: number | null } }>,
    days: number
  ) {
    const result = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const food = foodData.find(
        (d) => d.date.toISOString().split('T')[0] === dateStr
      );
      const exercise = exerciseData.find(
        (d) => d.date.toISOString().split('T')[0] === dateStr
      );

      result.push({
        date: dateStr,
        caloriesConsumed: Math.round(food?._sum.calories ?? 0),
        caloriesBurned: Math.round(exercise?._sum.caloriesBurned ?? 0),
        netCalories: Math.round((food?._sum.calories ?? 0) - (exercise?._sum.caloriesBurned ?? 0)),
        protein: Math.round(food?._sum.protein ?? 0),
        carbs: Math.round(food?._sum.carbs ?? 0),
        fat: Math.round(food?._sum.fat ?? 0),
        exerciseDuration: Math.round(exercise?._sum.duration ?? 0),
      });
    }

    return result;
  }
}
