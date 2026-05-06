import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/user.repository';
import { ProfileRepository } from '../repositories/profile.repository';
import { TokenRepository } from '../repositories/token.repository';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
} from '../utils/jwt';
import { ConflictError, UnauthorizedError, NotFoundError } from '../utils/errors';
import { env } from '../config/env';
import type { RegisterInput, LoginInput } from '../validators/auth.validator';

export class AuthService {
  private userRepo: UserRepository;
  private profileRepo: ProfileRepository;
  private tokenRepo: TokenRepository;

  constructor() {
    this.userRepo = new UserRepository();
    this.profileRepo = new ProfileRepository();
    this.tokenRepo = new TokenRepository();
  }

  async register(input: RegisterInput) {
    const existing = await this.userRepo.findByEmail(input.email);
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
    const user = await this.userRepo.create({
      email: input.email,
      password: hashedPassword,
    });

    await this.profileRepo.create(user.id, {
      firstName: input.firstName,
      lastName: input.lastName,
      age: input.age,
      gender: input.gender as 'MALE' | 'FEMALE' | 'OTHER',
      height: input.height,
      weight: input.weight,
      goalType: (input.goalType ?? 'MAINTENANCE') as 'WEIGHT_LOSS' | 'MUSCLE_GAIN' | 'MAINTENANCE',
      calorieGoal: input.calorieGoal ?? 2000,
      targetWeight: input.targetWeight,
    });

    const payload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await this.tokenRepo.save(user.id, refreshToken, getRefreshTokenExpiry());

    return { accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role } };
  }

  async login(input: LoginInput) {
    const user = await this.userRepo.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const payload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await this.tokenRepo.save(user.id, refreshToken, getRefreshTokenExpiry());

    return { accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role } };
  }

  async refresh(token: string) {
    const stored = await this.tokenRepo.findByToken(token);
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const payload = verifyRefreshToken(token);
    const user = await this.userRepo.findById(payload.userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    await this.tokenRepo.deleteByToken(token);

    const newPayload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(newPayload);
    const refreshToken = generateRefreshToken(newPayload);

    await this.tokenRepo.save(user.id, refreshToken, getRefreshTokenExpiry());

    return { accessToken, refreshToken };
  }

  async logout(token: string) {
    await this.tokenRepo.deleteByToken(token);
  }

  async logoutAll(userId: string) {
    await this.tokenRepo.deleteAllForUser(userId);
  }
}
