import { FoodService } from '../services/food.service';
import { FoodRepository } from '../repositories/food.repository';
import { NotFoundError, ForbiddenError } from '../utils/errors';

jest.mock('../repositories/food.repository');
const MockFoodRepo = FoodRepository as jest.MockedClass<typeof FoodRepository>;

describe('FoodService', () => {
  let foodService: FoodService;

  beforeEach(() => {
    jest.clearAllMocks();
    foodService = new FoodService();
  });

  describe('addEntry', () => {
    it('should create a food entry', async () => {
      const input = {
        date: '2025-01-01',
        foodName: 'Oatmeal',
        calories: 300,
        protein: 10,
        carbs: 54,
        fat: 5,
        quantity: 1,
        unit: 'bowl',
        mealType: 'BREAKFAST' as const,
      };

      MockFoodRepo.prototype.create.mockResolvedValue({
        id: 'entry-1',
        userId: 'user-1',
        ...input,
        date: new Date('2025-01-01'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await foodService.addEntry('user-1', input);
      expect(result).toHaveProperty('id', 'entry-1');
    });
  });

  describe('deleteEntry', () => {
    it('should delete an entry owned by the user', async () => {
      MockFoodRepo.prototype.findById.mockResolvedValue({
        id: 'entry-1',
        userId: 'user-1',
      } as any);
      MockFoodRepo.prototype.delete.mockResolvedValue({} as any);

      await expect(foodService.deleteEntry('user-1', 'entry-1')).resolves.toBeDefined();
    });

    it('should throw NotFoundError if entry does not exist', async () => {
      MockFoodRepo.prototype.findById.mockResolvedValue(null);

      await expect(foodService.deleteEntry('user-1', 'missing')).rejects.toThrow(NotFoundError);
    });

    it('should throw ForbiddenError if entry belongs to another user', async () => {
      MockFoodRepo.prototype.findById.mockResolvedValue({
        id: 'entry-1',
        userId: 'other-user',
      } as any);

      await expect(foodService.deleteEntry('user-1', 'entry-1')).rejects.toThrow(ForbiddenError);
    });
  });

  describe('getWeeklyTotals', () => {
    it('should return formatted weekly totals', async () => {
      MockFoodRepo.prototype.getWeeklyTotals.mockResolvedValue([
        {
          date: new Date('2025-01-01'),
          _sum: { calories: 1800, protein: 100, carbs: 200, fat: 60 },
        },
      ] as any);

      const result = await foodService.getWeeklyTotals('user-1');
      expect(result[0]).toHaveProperty('calories', 1800);
      expect(result[0]).toHaveProperty('protein', 100);
    });
  });
});
