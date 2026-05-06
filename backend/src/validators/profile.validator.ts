import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).max(50).optional(),
    lastName: z.string().min(1).max(50).optional(),
    age: z.number().int().min(13).max(120).optional(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
    height: z.number().positive().max(300).optional(),
    weight: z.number().positive().max(500).optional(),
    goalType: z.enum(['WEIGHT_LOSS', 'MUSCLE_GAIN', 'MAINTENANCE']).optional(),
    calorieGoal: z.number().int().min(500).max(10000).optional(),
    targetWeight: z.number().positive().nullable().optional(),
  }),
});

export const logWeightSchema = z.object({
  body: z.object({
    weight: z.number().positive().max(500),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    notes: z.string().max(200).optional(),
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>['body'];
