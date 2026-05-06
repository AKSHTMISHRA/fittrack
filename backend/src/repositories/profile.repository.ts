import { PrismaClient, Profile } from '@prisma/client';
import { prisma } from './prisma.client';
import { UpdateProfileInput } from '../validators/profile.validator';

export class ProfileRepository {
  private db: PrismaClient;

  constructor() {
    this.db = prisma;
  }

  async findByUserId(userId: string): Promise<Profile | null> {
    return this.db.profile.findUnique({ where: { userId } });
  }

  async create(userId: string, data: Omit<UpdateProfileInput, 'targetWeight'> & { firstName: string; lastName: string; age: number; gender: 'MALE' | 'FEMALE' | 'OTHER'; height: number; weight: number; targetWeight?: number | null }): Promise<Profile> {
    return this.db.profile.create({
      data: { userId, ...data },
    });
  }

  async update(userId: string, data: Partial<UpdateProfileInput>): Promise<Profile> {
    return this.db.profile.update({
      where: { userId },
      data,
    });
  }

  async logWeight(userId: string, weight: number, date: Date, notes?: string) {
    return this.db.weightLog.create({
      data: { userId, weight, date, notes },
    });
  }

  async getWeightHistory(userId: string, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    return this.db.weightLog.findMany({
      where: { userId, date: { gte: since } },
      orderBy: { date: 'asc' },
    });
  }
}
