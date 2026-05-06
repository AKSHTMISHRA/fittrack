import { PrismaClient, User, Role } from '@prisma/client';
import { prisma } from './prisma.client';

export class UserRepository {
  private db: PrismaClient;

  constructor() {
    this.db = prisma;
  }

  async findById(id: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { email } });
  }

  async create(data: { email: string; password: string; role?: Role }): Promise<User> {
    return this.db.user.create({ data });
  }

  async findWithProfile(id: string) {
    return this.db.user.findUnique({
      where: { id },
      include: { profile: true },
    });
  }

  async countAll(): Promise<number> {
    return this.db.user.count();
  }

  async findAll(skip = 0, take = 20) {
    return this.db.user.findMany({
      skip,
      take,
      include: { profile: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
