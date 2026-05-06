import { PrismaClient, Role, GoalType, Gender, ExerciseType, DayOfWeek } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dietapp.com' },
    update: {},
    create: {
      email: 'admin@dietapp.com',
      password: adminPassword,
      role: Role.ADMIN,
      profile: {
        create: {
          firstName: 'Admin',
          lastName: 'User',
          age: 30,
          gender: Gender.MALE,
          height: 175,
          weight: 75,
          goalType: GoalType.MAINTENANCE,
          calorieGoal: 2200,
        },
      },
    },
  });

  // Create test user
  const userPassword = await bcrypt.hash('User@123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      password: userPassword,
      role: Role.USER,
      profile: {
        create: {
          firstName: 'John',
          lastName: 'Doe',
          age: 28,
          gender: Gender.MALE,
          height: 180,
          weight: 85,
          goalType: GoalType.WEIGHT_LOSS,
          calorieGoal: 1800,
          targetWeight: 75,
        },
      },
    },
  });

  // Add sample food entries for the last 7 days
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateOnly = new Date(date.toISOString().split('T')[0]);

    await prisma.foodEntry.createMany({
      data: [
        {
          userId: user.id,
          date: dateOnly,
          foodName: 'Oatmeal',
          calories: 300,
          protein: 10,
          carbs: 54,
          fat: 5,
          quantity: 1,
          unit: 'bowl',
          mealType: 'BREAKFAST',
        },
        {
          userId: user.id,
          date: dateOnly,
          foodName: 'Chicken Breast',
          calories: 250,
          protein: 46,
          carbs: 0,
          fat: 5,
          quantity: 150,
          unit: 'g',
          mealType: 'LUNCH',
        },
        {
          userId: user.id,
          date: dateOnly,
          foodName: 'Brown Rice',
          calories: 215,
          protein: 5,
          carbs: 45,
          fat: 2,
          quantity: 1,
          unit: 'cup',
          mealType: 'LUNCH',
        },
        {
          userId: user.id,
          date: dateOnly,
          foodName: 'Salmon',
          calories: 350,
          protein: 40,
          carbs: 0,
          fat: 20,
          quantity: 200,
          unit: 'g',
          mealType: 'DINNER',
        },
      ],
      skipDuplicates: true,
    });
  }

  // Add exercise plans
  const exercisePlans = [
    { dayOfWeek: DayOfWeek.MONDAY, exerciseName: 'Running', type: ExerciseType.CARDIO, duration: 30 },
    { dayOfWeek: DayOfWeek.MONDAY, exerciseName: 'Push-ups', type: ExerciseType.STRENGTH, duration: 20, sets: 3, reps: 15 },
    { dayOfWeek: DayOfWeek.WEDNESDAY, exerciseName: 'Cycling', type: ExerciseType.CARDIO, duration: 45 },
    { dayOfWeek: DayOfWeek.WEDNESDAY, exerciseName: 'Pull-ups', type: ExerciseType.STRENGTH, duration: 20, sets: 3, reps: 10 },
    { dayOfWeek: DayOfWeek.FRIDAY, exerciseName: 'Swimming', type: ExerciseType.CARDIO, duration: 40 },
    { dayOfWeek: DayOfWeek.FRIDAY, exerciseName: 'Squats', type: ExerciseType.STRENGTH, duration: 25, sets: 4, reps: 12 },
    { dayOfWeek: DayOfWeek.SATURDAY, exerciseName: 'HIIT Training', type: ExerciseType.HIIT, duration: 30 },
  ];

  for (const plan of exercisePlans) {
    await prisma.exercisePlan.create({
      data: { userId: user.id, ...plan },
    });
  }

  // Add exercise logs for last 7 days
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateOnly = new Date(date.toISOString().split('T')[0]);

    await prisma.exerciseLog.createMany({
      data: [
        {
          userId: user.id,
          date: dateOnly,
          exerciseName: 'Running',
          type: ExerciseType.CARDIO,
          duration: 30,
          caloriesBurned: 280,
        },
      ],
      skipDuplicates: true,
    });
  }

  // Add weight logs
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateOnly = new Date(date.toISOString().split('T')[0]);

    await prisma.weightLog.upsert({
      where: { userId_date: { userId: user.id, date: dateOnly } },
      update: {},
      create: {
        userId: user.id,
        date: dateOnly,
        weight: 85 - i * 0.1,
      },
    });
  }

  console.log('Seed completed!');
  console.log('Admin: admin@dietapp.com / Admin@123');
  console.log('User: john@example.com / User@123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
