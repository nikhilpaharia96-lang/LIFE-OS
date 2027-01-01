import type { Table } from 'dexie';
import { db } from './database';
import {
  NOTION_DEFAULT_HABITS,
  NOTION_DEFAULT_NOT_TODO,
  NOTION_DEFAULT_SUCCESS_LIST,
  NOTION_SEM4_EXAMS
} from '../data/notionGrowthData';
import { currentWeekKey, todayISO } from '../utils/format';

/** Adds only the rows that are not there yet, so a re-sync never resets progress. */
async function addMissing<T extends { id: string }>(table: Table<T, string>, rows: T[]): Promise<number> {
  const found = await table.bulkGet(rows.map((r) => r.id));
  const missing = rows.filter((_, i) => !found[i]);
  if (missing.length) await table.bulkAdd(missing);
  return missing.length;
}

/**
 * Safely imports / syncs Nikhil's exact Notion GROWTH PLANNER (1) data
 * (Sem 4 May 2027 exams, real goals, real tasks, weekly habits, and action plan)
 * without wiping any existing user entries. Idempotent via deterministic IDs.
 */
export async function syncNotionGrowthPlanner(): Promise<{ importedCount: number }> {
  const now = new Date().toISOString();
  const weekKey = currentWeekKey();
  const today = todayISO();

  let count = 0;

  // 1. Ensure Sem 4 exists
  const existingSem = await db.semesters.get('sem_4');
  if (!existingSem) {
    await db.semesters.put({
      id: 'sem_4',
      name: '4th Semester',
      term: 'B.Sc Chemistry Major',
      isCurrent: true,
      targetSGPA: 8.5
    });
  }

  // 2. Real Sem 4 Subjects matching Notion exam codes
  const realSubjects = [
    { id: 'sub_sec_fuel', semesterId: 'sem_4', code: 'CHE-SEC-3213', name: 'Fuel Chemistry', branch: 'Elective' as const, credits: 3 },
    { id: 'sub_mdc_ict', semesterId: 'sem_4', code: 'ICT-MDC-3213', name: 'ICT-III', branch: 'Elective' as const, credits: 3 },
    { id: 'sub_vac_efe', semesterId: 'sem_4', code: 'EFE-VAC-3212', name: 'Environmental Ethics & Forest Ecology', branch: 'Elective' as const, credits: 2 },
    { id: 'sub_maj_chem4', semesterId: 'sem_4', code: 'CHE-MAJ-3214', name: 'Chemistry-IV', branch: 'Organic' as const, credits: 4 },
    { id: 'sub_maj_light', semesterId: 'sem_4', code: 'CHE-MAJ-3224', name: 'Light-Matter Interaction', branch: 'Physical' as const, credits: 4 },
    { id: 'sub_min_bot', semesterId: 'sem_4', code: 'BOT-MIN-3214', name: 'Lab & Field Techniques in Plant Science', branch: 'Practical' as const, credits: 4 }
  ];
  count += await addMissing(db.subjects, realSubjects);

  // 3. Real Sem 4 May 2027 Exam Timetable
  const codeToSubId: Record<string, string> = Object.fromEntries(realSubjects.map((s) => [s.code, s.id]));
  const realExams = NOTION_SEM4_EXAMS.map((ex, i) => ({
    id: `notion_ex_${i + 1}`,
    subjectId: codeToSubId[ex.code] || 'sub_maj_chem4',
    kind: 'exam' as const,
    title: `${ex.paper} (${ex.code})`,
    date: ex.date,
    time: ex.time,
    maxMarks: 100,
    status: 'upcoming' as const,
    notes: 'Imported from Notion GROWTH PLANNER (1) — Sem 4 Exam Routine 2027'
  }));
  count += await addMissing(db.exams, realExams);

  // 4. Real Goals from Notion Goals Database
  const realGoals = [
    { id: 'ng_sem4_syl', title: 'Complete Sem 4 syllabus', category: 'Education' as const, horizon: 'Quarterly' as const, targetDate: '2027-03-31', progress: 0, metricLabel: '0 / 100% syllabus', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_sem4_85', title: 'Score 85% in Sem 4', category: 'Education' as const, horizon: 'Yearly' as const, targetDate: '2027-06-30', progress: 0, metricLabel: '0 / 85% marks', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_earn_1l', title: 'Earn ₹1 lakh in 2027', category: 'Finance' as const, horizon: 'Yearly' as const, targetDate: '2027-12-31', progress: 0, metricLabel: '₹0 / ₹1,00,000', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_2_sites', title: 'Publish 2 live websites', category: 'Career & Dev' as const, horizon: 'Quarterly' as const, targetDate: '2027-03-31', progress: 0, metricLabel: '0 / 2 websites', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_1_app', title: 'Build 1 app', category: 'Career & Dev' as const, horizon: 'Yearly' as const, targetDate: '2027-12-31', progress: 0, metricLabel: '0 / 1 app', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_10_yt', title: 'Publish 10 YouTube videos', category: 'YouTube' as const, horizon: 'Quarterly' as const, targetDate: '2027-03-31', progress: 0, metricLabel: '0 / 10 videos', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_36_wk', title: 'Complete 36 workouts', category: 'Fitness' as const, horizon: 'Quarterly' as const, targetDate: '2027-03-31', progress: 0, metricLabel: '0 / 36 sessions', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_20_fight', title: 'Attend 20 coached fight classes', category: 'Fitness' as const, horizon: 'Quarterly' as const, targetDate: '2027-03-31', progress: 0, metricLabel: '0 / 20 classes', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_5kg', title: 'Gain 5 kg healthy weight', category: 'Fitness' as const, horizon: 'Yearly' as const, targetDate: '2027-12-31', progress: 0, metricLabel: '0 / 5 kg gained', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_3_places', title: 'Explore 3 new places', category: 'Travel & Life' as const, horizon: 'Yearly' as const, targetDate: '2027-12-31', progress: 0, metricLabel: '0 / 3 places', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_bike', title: 'Own a bike', category: 'Travel & Life' as const, horizon: '5-Year' as const, targetDate: '2031-12-31', progress: 0, metricLabel: '0 / 1 bike', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_biz', title: 'Build a strong business', category: 'Career & Dev' as const, horizon: 'Lifetime' as const, targetDate: '2036-12-31', progress: 0, metricLabel: '0 / 1 business', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_house', title: 'Own a house', category: 'Travel & Life' as const, horizon: 'Lifetime' as const, targetDate: '2036-12-31', progress: 0, metricLabel: '0 / 1 house', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_10_countries', title: 'Explore 10 countries', category: 'Travel & Life' as const, horizon: 'Lifetime' as const, targetDate: '2040-12-31', progress: 0, metricLabel: '0 / 10 countries', status: 'active' as const, createdAt: now, updatedAt: now },
    { id: 'ng_millionaire', title: 'Become a millionaire (net worth)', category: 'Finance' as const, horizon: 'Lifetime' as const, targetDate: '2035-12-31', progress: 0, metricLabel: '₹0 / ₹10,00,000+', status: 'active' as const, createdAt: now, updatedAt: now }
  ];
  count += await addMissing(db.goals, realGoals);

  // 5. Real Tasks from Notion "Aaj ke Tasks"
  const realTasks = [
    { id: 'nt_1', title: 'List all Sem 4 papers and chapters in the Chemistry tracker', category: 'Education' as const, priority: 'high' as const, status: 'todo' as const, dueDate: '2027-01-01', goalId: 'ng_sem4_syl', isBigThree: true, createdAt: now, updatedAt: now },
    { id: 'nt_2', title: 'Note the Sem 4 exam date and set the goal deadline', category: 'Education' as const, priority: 'high' as const, status: 'completed' as const, dueDate: '2027-01-02', goalId: 'ng_sem4_85', notes: 'All 6 May 2027 exam dates imported!', completedAt: now, createdAt: now, updatedAt: now },
    { id: 'nt_3', title: 'Build your first HTML page', category: 'Career & Dev' as const, priority: 'medium' as const, status: 'todo' as const, dueDate: '2027-01-01', goalId: 'ng_2_sites', isBigThree: true, createdAt: now, updatedAt: now },
    { id: 'nt_4', title: 'Choose a gym or home workout plan in openGym', category: 'Fitness' as const, priority: 'medium' as const, status: 'todo' as const, dueDate: '2027-01-01', goalId: 'ng_36_wk', isBigThree: true, notes: 'Integrated directly in Health, Fitness & openGym tab!', createdAt: now, updatedAt: now },
    { id: 'nt_5', title: 'Write the script for your first video', category: 'YouTube' as const, priority: 'low' as const, status: 'todo' as const, dueDate: '2027-01-03', goalId: 'ng_10_yt', createdAt: now, updatedAt: now },
    { id: 'nt_6', title: 'Visit a boxing or martial arts class with a coach', category: 'Fitness' as const, priority: 'low' as const, status: 'todo' as const, dueDate: '2027-01-09', goalId: 'ng_20_fight', createdAt: now, updatedAt: now }
  ];
  count += await addMissing(db.tasks, realTasks);

  // 6. Weekly Habit Tracker rows
  const habits = NOTION_DEFAULT_HABITS.map((h, i) => ({
    id: `hab_${weekKey}_${i + 1}`,
    name: h.name,
    weekKey,
    target: h.target,
    days: { Mon: false, Tue: false, Wed: false, Thu: false, Fri: false, Sat: false, Sun: false },
    order: i
  }));
  for (const hab of habits) {
    const exists = await db.habits.get(hab.id);
    if (!exists) {
      await db.habits.put(hab);
      count++;
    }
  }

  // 7. Today Action Plan seed (only if not already created for today)
  const existingPlan = await db.actionPlans.get(today);
  if (!existingPlan) {
    await db.actionPlans.put({
      date: today,
      successList: NOTION_DEFAULT_SUCCESS_LIST.map((text) => ({ text, done: false })),
      notToDoList: NOTION_DEFAULT_NOT_TODO.map((text) => ({ text, done: false })),
      gratitude: ['', '', ''],
      makeTodayGreat: ['', '', ''],
      affirmations: ['', '', ''],
      lifePurpose: '',
      updatedAt: now
    });
    count++;
  }

  return { importedCount: count };
}
