import { AuthService } from '../services/auth.service';
import { UserRepository } from '../repositories/user.repository';
import { ProfileRepository } from '../repositories/profile.repository';
import { TokenRepository } from '../repositories/token.repository';
import { ConflictError, UnauthorizedError } from '../utils/errors';
import bcrypt from 'bcryptjs';

jest.mock('../repositories/user.repository');
jest.mock('../repositories/profile.repository');
jest.mock('../repositories/token.repository');

const MockUserRepo = UserRepository as jest.MockedClass<typeof UserRepository>;
const MockProfileRepo = ProfileRepository as jest.MockedClass<typeof ProfileRepository>;
const MockTokenRepo = TokenRepository as jest.MockedClass<typeof TokenRepository>;

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    authService = new AuthService();
  });

  describe('register', () => {
    const validInput = {
      email: 'test@example.com',
      password: 'Test@123',
      firstName: 'Test',
      lastName: 'User',
      age: 25,
      gender: 'MALE' as const,
      height: 175,
      weight: 70,
    };

    it('should register a new user successfully', async () => {
      MockUserRepo.prototype.findByEmail.mockResolvedValue(null);
      MockUserRepo.prototype.create.mockResolvedValue({
        id: 'user-1',
        email: validInput.email,
        password: 'hashed',
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      MockProfileRepo.prototype.create.mockResolvedValue({} as any);
      MockTokenRepo.prototype.save.mockResolvedValue({} as any);

      const result = await authService.register(validInput);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe(validInput.email);
    });

    it('should throw ConflictError if email already exists', async () => {
      MockUserRepo.prototype.findByEmail.mockResolvedValue({
        id: 'existing',
        email: validInput.email,
      } as any);

      await expect(authService.register(validInput)).rejects.toThrow(ConflictError);
    });
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('Test@123', 4);
      MockUserRepo.prototype.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        password: hashedPassword,
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      MockTokenRepo.prototype.save.mockResolvedValue({} as any);

      const result = await authService.login({ email: 'test@example.com', password: 'Test@123' });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw UnauthorizedError for invalid email', async () => {
      MockUserRepo.prototype.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({ email: 'noone@example.com', password: 'Test@123' })
      ).rejects.toThrow(UnauthorizedError);
    });

    it('should throw UnauthorizedError for wrong password', async () => {
      const hashedPassword = await bcrypt.hash('Correct@123', 4);
      MockUserRepo.prototype.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        password: hashedPassword,
        role: 'USER',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        authService.login({ email: 'test@example.com', password: 'Wrong@123' })
      ).rejects.toThrow(UnauthorizedError);
    });
  });
});
