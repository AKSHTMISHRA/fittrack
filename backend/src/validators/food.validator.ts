import { z } from 'zod';

export const createFoodEntrySchema = z.object({
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    foodName: z.string().min(1).max(100),
    calories: z.number().nonnegative().max(10000),
    protein: z.number().nonnegative().max(500).default(0),
    carbs: z.number().nonnegative().max(500).default(0),
    fat: z.number().nonnegative().max(500).default(0),
    quantity: z.number().positive().default(1),
    unit: z.string().max(20).default('serving'),
    mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK', 'OTHER']).default('OTHER'),
  }),
});

export const getFoodEntriesSchema = z.object({
  query: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
});

export type CreateFoodEntryInput = z.infer<typeof createFoodEntrySchema>['body'];
