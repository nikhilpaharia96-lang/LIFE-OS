import Dexie, { type Table } from 'dexie';
import type {
  AcademicNote,
  BodyMetric,
  BookResource,
  ChannelSnapshot,
  ClientLead,
  DailyActionPlan,
  DecisionEntry,
  DevProject,
  DreamAchievement,
  ExamRecord,
  ExerciseLibraryItem,
  FinanceTransaction,
  FinancialGoal,
  FitnessGoal,
  Goal,
  HabitTrackerItem,
  LifeOSBackupPayload,
  MonthlyBudget,
  NetWorthItem,
  NutritionSleepLog,
  ProblemNote,
  QuotationPayment,
  ReviewEntry,
  RoadmapStep,
  SelfDefenceLog,
  Semester,
  SkillItem,
  StudySession,
  Subject,
  SyllabusTopic,
  Task,
  TravelExpense,
  TravelPlace,
  UserProfile,
  WorkoutLog,
  YouTubeVideo
} from '../types';

export const SCHEMA_VERSION = 2;

export class NikhilLifeOSDB extends Dexie {
  settings!: Table<UserProfile, string>;
  tasks!: Table<Task, string>;
  goals!: Table<Goal, string>;

  // Education
  semesters!: Table<Semester, string>;
  subjects!: Table<Subject, string>;
  syllabusTopics!: Table<SyllabusTopic, string>;
  studySessions!: Table<StudySession, string>;
  academicNotes!: Table<AcademicNote, string>;
  exams!: Table<ExamRecord, string>;

  // Skills & Business
  skills!: Table<SkillItem, string>;
  roadmapSteps!: Table<RoadmapStep, string>;
  projects!: Table<DevProject, string>;
  clients!: Table<ClientLead, string>;
  quotations!: Table<QuotationPayment, string>;

  // Finance
  transactions!: Table<FinanceTransaction, string>;
  budgets!: Table<MonthlyBudget, string>;
  financialGoals!: Table<FinancialGoal, string>;
  netWorthItems!: Table<NetWorthItem, string>;

  // Fitness & Health
  exercises!: Table<ExerciseLibraryItem, string>;
  workouts!: Table<WorkoutLog, string>;
  selfDefenceLogs!: Table<SelfDefenceLog, string>;
  bodyMetrics!: Table<BodyMetric, string>;
  nutritionSleep!: Table<NutritionSleepLog, string>;
  fitnessGoals!: Table<FitnessGoal, string>;

  // YouTube
  videos!: Table<YouTubeVideo, string>;
  channelSnapshots!: Table<ChannelSnapshot, string>;

  // Life & Freedom
  travelPlaces!: Table<TravelPlace, string>;
  travelExpenses!: Table<TravelExpense, string>;
  books!: Table<BookResource, string>;
  dreams!: Table<DreamAchievement, string>;

  // Reviews
  reviews!: Table<ReviewEntry, string>;
  decisions!: Table<DecisionEntry, string>;

  // Growth Planner (Notion)
  habits!: Table<HabitTrackerItem, string>;
  actionPlans!: Table<DailyActionPlan, string>;
  problems!: Table<ProblemNote, string>;

  constructor() {
    super('NikhilLifeOSDB');
    const stores = {
      settings: 'key',
      tasks: 'id, category, priority, status, dueDate, goalId, projectId, isBigThree, isMIT',
      goals: 'id, category, horizon, status, targetDate',

      semesters: 'id, isCurrent',
      subjects: 'id, semesterId, branch, code',
      syllabusTopics: 'id, subjectId, status, completed',
      studySessions: 'id, subjectId, date',
      academicNotes: 'id, subjectId, type, solved',
      exams: 'id, subjectId, kind, date, status',

      skills: 'id, area, stage',
      roadmapSteps: 'id, phase, status',
      projects: 'id, type, status, clientId, featuredInPortfolio',
      clients: 'id, stage, nextFollowUp',
      quotations: 'id, clientId, type, status, dueDate',

      transactions: 'id, type, category, date, account, isBusiness',
      budgets: 'id, month, category',
      financialGoals: 'id, category, targetDate',
      netWorthItems: 'id, kind, category',

      exercises: 'id, muscleGroup',
      workouts: 'id, date, type',
      selfDefenceLogs: 'id, date, discipline',
      bodyMetrics: 'id, date',
      nutritionSleep: 'id, date',
      fitnessGoals: 'id, achieved',

      videos: 'id, stage, scheduledDate, publishedDate',
      channelSnapshots: 'id, date',

      travelPlaces: 'id, region, status',
      travelExpenses: 'id, placeId, date, category',
      books: 'id, kind, status',
      dreams: 'id, kind, achieved',

      reviews: 'id, period, periodKey',
      decisions: 'id, date, status',

      habits: 'id, weekKey, order',
      actionPlans: 'date',
      problems: 'id, date, resolved'
    };
    this.version(1).stores({
      settings: stores.settings,
      tasks: stores.tasks,
      goals: stores.goals,
      semesters: stores.semesters,
      subjects: stores.subjects,
      syllabusTopics: stores.syllabusTopics,
      studySessions: stores.studySessions,
      academicNotes: stores.academicNotes,
      exams: stores.exams,
      skills: stores.skills,
      roadmapSteps: stores.roadmapSteps,
      projects: stores.projects,
      clients: stores.clients,
      quotations: stores.quotations,
      transactions: stores.transactions,
      budgets: stores.budgets,
      financialGoals: stores.financialGoals,
      netWorthItems: stores.netWorthItems,
      exercises: stores.exercises,
      workouts: stores.workouts,
      selfDefenceLogs: stores.selfDefenceLogs,
      bodyMetrics: stores.bodyMetrics,
      nutritionSleep: stores.nutritionSleep,
      fitnessGoals: stores.fitnessGoals,
      videos: stores.videos,
      channelSnapshots: stores.channelSnapshots,
      travelPlaces: stores.travelPlaces,
      travelExpenses: stores.travelExpenses,
      books: stores.books,
      dreams: stores.dreams,
      reviews: stores.reviews,
      decisions: stores.decisions
    });
    this.version(SCHEMA_VERSION).stores(stores);
  }
}

export const db = new NikhilLifeOSDB();

export const DEFAULT_PROFILE: UserProfile = {
  key: 'profile',
  name: 'Nikhil Paharia',
  tagline: 'Design Your Life. Build Your Future. Own Your Freedom.',
  location: 'Assam, India',
  education: 'B.Sc Chemistry Major, 4th Semester',
  career: 'Web Development (learning)',
  currency: 'INR',
  longTermDream: 'Become a millionaire',
  priorities: [
    'Education and academic excellence',
    'Web development, skills, freelancing and earning',
    'Fitness, strength and self-defence',
    'YouTube and content creation',
    'Travel, independence and financial freedom'
  ],
  pinEnabled: false,
  theme: 'system',
  seeded: false
};

export const ALL_BACKUP_TABLES = [
  'settings',
  'tasks',
  'goals',
  'semesters',
  'subjects',
  'syllabusTopics',
  'studySessions',
  'academicNotes',
  'exams',
  'skills',
  'roadmapSteps',
  'projects',
  'clients',
  'quotations',
  'transactions',
  'budgets',
  'financialGoals',
  'netWorthItems',
  'exercises',
  'workouts',
  'selfDefenceLogs',
  'bodyMetrics',
  'nutritionSleep',
  'fitnessGoals',
  'videos',
  'channelSnapshots',
  'travelPlaces',
  'travelExpenses',
  'books',
  'dreams',
  'reviews',
  'decisions',
  'habits',
  'actionPlans',
  'problems'
] as const;

export async function exportFullBackup(): Promise<LifeOSBackupPayload> {
  const data: Record<string, unknown[]> = {};
  for (const name of ALL_BACKUP_TABLES) {
    const table = db.table(name);
    data[name] = await table.toArray();
  }
  const now = new Date().toISOString();
  await db.settings.update('profile', { lastBackupAt: now }).catch(() => {});
  return {
    app: 'NIKHIL_PAHARIA_LIFE_OS',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now,
    data
  };
}

export async function importFullBackup(
  payload: LifeOSBackupPayload,
  mode: 'replace' | 'merge' = 'replace'
): Promise<{ importedTables: number; importedRecords: number }> {
  if (!payload || payload.app !== 'NIKHIL_PAHARIA_LIFE_OS' || typeof payload.data !== 'object') {
    throw new Error('Invalid backup file. Please select a valid NIKHIL PAHARIA — LIFE OS JSON backup.');
  }

  let importedTables = 0;
  let importedRecords = 0;

  await db.transaction('rw', ALL_BACKUP_TABLES.map((t) => db.table(t)), async () => {
    if (mode === 'replace') {
      for (const name of ALL_BACKUP_TABLES) {
        await db.table(name).clear();
      }
    }
    for (const name of ALL_BACKUP_TABLES) {
      const rows = payload.data[name];
      if (Array.isArray(rows) && rows.length > 0) {
        await db.table(name).bulkPut(rows);
        importedTables++;
        importedRecords += rows.length;
      }
    }
    // Always keep profile record present
    const profile = await db.settings.get('profile');
    if (!profile) {
      await db.settings.put({ ...DEFAULT_PROFILE, seeded: true });
    }
  });

  return { importedTables, importedRecords };
}

export async function wipeAllData(): Promise<void> {
  await db.transaction('rw', ALL_BACKUP_TABLES.map((t) => db.table(t)), async () => {
    for (const name of ALL_BACKUP_TABLES) {
      await db.table(name).clear();
    }
    await db.settings.put({ ...DEFAULT_PROFILE, seeded: true });
  });
}

export async function getStorageSummary(): Promise<{ table: string; count: number }[]> {
  const result: { table: string; count: number }[] = [];
  for (const name of ALL_BACKUP_TABLES) {
    if (name === 'settings') continue;
    const count = await db.table(name).count();
    result.push({ table: name, count });
  }
  return result;
}
