import { z } from 'zod';

const exerciseTypeEnum = z.enum(['CARDIO', 'STRENGTH', 'FLEXIBILITY', 'HIIT', 'OTHER']);
const dayOfWeekEnum = z.enum(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']);

export const createExercisePlanSchema = z.object({
  body: z.object({
    dayOfWeek: dayOfWeekEnum,
    exerciseName: z.string().min(1).max(100),
    type: exerciseTypeEnum,
    duration: z.number().int().positive().max(480),
    sets: z.number().int().positive().optional(),
    reps: z.number().int().positive().optional(),
    weight: z.number().positive().optional(),
    notes: z.string().max(500).optional(),
  }),
});

export const createExerciseLogSchema = z.object({
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    exerciseName: z.string().min(1).max(100),
    type: exerciseTypeEnum,
    duration: z.number().int().positive().max(480),
    caloriesBurned: z.number().nonnegative().max(5000),
    sets: z.number().int().positive().optional(),
    reps: z.number().int().positive().optional(),
    weight: z.number().positive().optional(),
    notes: z.string().max(500).optional(),
  }),
});

export type CreateExercisePlanInput = z.infer<typeof createExercisePlanSchema>['body'];
export type CreateExerciseLogInput = z.infer<typeof createExerciseLogSchema>['body'];
