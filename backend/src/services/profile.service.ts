import { ProfileRepository } from '../repositories/profile.repository';
import { UserRepository } from '../repositories/user.repository';
import { NotFoundError } from '../utils/errors';
import { UpdateProfileInput } from '../validators/profile.validator';

export class ProfileService {
  private profileRepo: ProfileRepository;
  private userRepo: UserRepository;

  constructor() {
    this.profileRepo = new ProfileRepository();
    this.userRepo = new UserRepository();
  }

  async getProfile(userId: string) {
    const user = await this.userRepo.findWithProfile(userId);
    if (!user) throw new NotFoundError('User');
    return user;
  }

  async updateProfile(userId: string, data: UpdateProfileInput) {
    const profile = await this.profileRepo.findByUserId(userId);
    if (!profile) throw new NotFoundError('Profile');
    return this.profileRepo.update(userId, data);
  }

  async logWeight(userId: string, weight: number, dateStr?: string, notes?: string) {
    const date = dateStr ? new Date(dateStr) : new Date();
    const profile = await this.profileRepo.findByUserId(userId);
    if (!profile) throw new NotFoundError('Profile');

    const log = await this.profileRepo.logWeight(userId, weight, date, notes);
    await this.profileRepo.update(userId, { weight });
    return log;
  }

  async getWeightHistory(userId: string, days = 30) {
    return this.profileRepo.getWeightHistory(userId, days);
  }

  async getGoalProgress(userId: string) {
    const profile = await this.profileRepo.findByUserId(userId);
    if (!profile) throw new NotFoundError('Profile');

    const weightHistory = await this.profileRepo.getWeightHistory(userId, 90);
    const startWeight = weightHistory.length > 0 ? weightHistory[0].weight : profile.weight;
    const currentWeight = profile.weight;
    const targetWeight = profile.targetWeight;

    let progressPercent = 0;
    let remainingKg = 0;
    let estimatedDays: number | null = null;

    if (targetWeight) {
      const totalChange = Math.abs(startWeight - targetWeight);
      const achievedChange = Math.abs(startWeight - currentWeight);
      progressPercent = totalChange > 0 ? Math.min((achievedChange / totalChange) * 100, 100) : 0;
      remainingKg = Math.abs(currentWeight - targetWeight);

      // Estimate days based on recent trend
      if (weightHistory.length >= 2) {
        const recentLogs = weightHistory.slice(-7);
        if (recentLogs.length >= 2) {
          const firstLog = recentLogs[0];
          const lastLog = recentLogs[recentLogs.length - 1];
          const daysDiff = Math.max(1, (lastLog.date.getTime() - firstLog.date.getTime()) / (1000 * 60 * 60 * 24));
          const weightChangePerDay = (firstLog.weight - lastLog.weight) / daysDiff;

          if (weightChangePerDay > 0 && remainingKg > 0) {
            estimatedDays = Math.round(remainingKg / weightChangePerDay);
          }
        }
      }
    }

    return {
      currentWeight,
      targetWeight,
      startWeight,
      progressPercent: Math.round(progressPercent),
      remainingKg: Math.round(remainingKg * 10) / 10,
      goalType: profile.goalType,
      estimatedDays,
    };
  }
}
