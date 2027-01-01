import { db, DEFAULT_PROFILE, ALL_BACKUP_TABLES } from './database';
import { syncNotionGrowthPlanner } from './notionSync';

export async function ensureSeeded(): Promise<void> {
  const existing = await db.settings.get('profile');
  if (existing?.seeded) return;

  // Double-check if user already has data without the seeded flag
  const taskCount = await db.tasks.count();
  if (taskCount > 0) {
    await db.settings.put({ ...(existing ?? DEFAULT_PROFILE), seeded: true });
    return;
  }

  await seedInitialData();
}

/**
 * First launch. Only real information goes in here: the profile, the exercise
 * list and the data copied from the Notion Growth Planner. Marks, money,
 * clients, weight and other records start empty so every number in the app is true.
 */
export async function seedInitialData(forceReset = false): Promise<void> {
  await db.transaction('rw', ALL_BACKUP_TABLES.map((t) => db.table(t)), async () => {
    if (forceReset) {
      for (const name of ALL_BACKUP_TABLES) {
        await db.table(name).clear();
      }
    }

    await db.settings.put({ ...DEFAULT_PROFILE, seeded: true });

    await db.exercises.bulkPut([
      { id: 'e_1', name: 'Push-Ups (Weighted / Tempo)', muscleGroup: 'Chest', equipment: 'Bodyweight' },
      { id: 'e_2', name: 'Pull-Ups', muscleGroup: 'Back', equipment: 'Pull-up Bar' },
      { id: 'e_3', name: 'Goblet / Barbell Squats', muscleGroup: 'Legs', equipment: 'Dumbbell / Barbell' },
      { id: 'e_4', name: 'Overhead Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Dumbbells' },
      { id: 'e_5', name: 'Plank & Hanging Knee Raises', muscleGroup: 'Core', equipment: 'Bodyweight' },
      { id: 'e_6', name: 'Shadow Boxing Intervals', muscleGroup: 'Self-Defence', equipment: 'None' }
    ]);
  });

  // Nikhil's real schedule, habits, exams, goals and tasks from Notion
  await syncNotionGrowthPlanner().catch(() => {});
}
