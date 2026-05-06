import { PrismaClient } from '@prisma/client';
import { prisma } from './prisma.client';

export class TokenRepository {
  private db: PrismaClient;

  constructor() {
    this.db = prisma;
  }

  async save(userId: string, token: string, expiresAt: Date) {
    return this.db.refreshToken.create({ data: { userId, token, expiresAt } });
  }

  async findByToken(token: string) {
    return this.db.refreshToken.findUnique({ where: { token } });
  }

  async deleteByToken(token: string) {
    return this.db.refreshToken.deleteMany({ where: { token } });
  }

  async deleteAllForUser(userId: string) {
    return this.db.refreshToken.deleteMany({ where: { userId } });
  }

  async deleteExpired() {
    return this.db.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }
}
