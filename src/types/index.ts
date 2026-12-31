export type RouteId =
  | 'dashboard'
  | 'growth'
  | 'tasks'
  | 'goals'
  | 'education'
  | 'skills'
  | 'finance'
  | 'fitness'
  | 'youtube'
  | 'life'
  | 'reviews'
  | 'settings';

export type TaskCategory =
  | 'Education'
  | 'Career & Dev'
  | 'Freelancing'
  | 'Fitness'
  | 'YouTube'
  | 'Finance'
  | 'Personal';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  priority: Priority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD
  goalId?: string;
  projectId?: string;
  isBigThree?: boolean;
  isMIT?: boolean; // Most Important Task
  notes?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type GoalCategory =
  | 'Education'
  | 'Career & Dev'
  | 'Fitness'
  | 'YouTube'
  | 'Finance'
  | 'Travel & Life';

export interface Goal {
  id: string;
  title: string;
  category: GoalCategory;
  horizon: 'Quarterly' | 'Yearly' | '5-Year' | 'Lifetime';
  targetDate: string;
  progress: number; // 0..100
  metricLabel?: string;
  status: 'active' | 'completed' | 'paused';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/* ==================== EDUCATION ==================== */
export type TopicConfidence = 'green' | 'yellow' | 'red';

export interface Semester {
  id: string;
  name: string;
  term: string;
  isCurrent: boolean;
  targetSGPA?: number;
  achievedSGPA?: number;
  notes?: string;
}

export interface Subject {
  id: string;
  semesterId: string;
  code: string;
  name: string;
  branch: 'Organic' | 'Inorganic' | 'Physical' | 'Analytical' | 'Elective' | 'Practical';
  credits: number;
  professor?: string;
  notes?: string;
}

export interface SyllabusTopic {
  id: string;
  subjectId: string;
  unit: string;
  title: string;
  status: TopicConfidence; // green=Strong, yellow=Needs Revision, red=Weak
  completed: boolean;
  revisionCount: number;
  lastRevised?: string;
  notes?: string;
  pyqImportant?: boolean;
}

export interface StudySession {
  id: string;
  subjectId: string;
  topicTitle?: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  focusRating: number; // 1..5
  notes?: string;
  createdAt: string;
}

export interface AcademicNote {
  id: string;
  subjectId: string;
  type: 'note' | 'pyq' | 'practical';
  title: string;
  yearOrExp?: string;
  content: string;
  tags?: string;
  solved?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExamRecord {
  id: string;
  subjectId: string;
  kind: 'exam' | 'mock';
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  venue?: string;
  maxMarks?: number;
  scoredMarks?: number;
  status: 'upcoming' | 'completed';
  notes?: string;
}

/* ==================== SKILLS & BUSINESS ==================== */
export interface SkillItem {
  id: string;
  name: string;
  area: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'Mobile/PWA' | 'Tools' | 'Soft Skills';
  stage: 'Exploring' | 'Practicing' | 'Shipped' | 'Production';
  practicalAchievements: string; // Concrete proof instead of fake percentages
  resources?: string;
  updatedAt: string;
}

export interface RoadmapStep {
  id: string;
  phase: string;
  title: string;
  description: string;
  status: 'planned' | 'learning' | 'completed';
  targetDate?: string;
  proofLink?: string;
}

export interface DevProject {
  id: string;
  name: string;
  type: 'Personal' | 'Portfolio' | 'Client' | 'SaaS' | 'Open Source';
  techStack: string;
  status: 'idea' | 'building' | 'live' | 'maintenance' | 'archived';
  clientId?: string;
  liveUrl?: string;
  repoUrl?: string;
  description: string;
  featuredInPortfolio: boolean;
  startedAt?: string;
  updatedAt: string;
}

export type LeadStage = 'lead' | 'contacted' | 'proposal' | 'active' | 'completed' | 'lost';

export interface ClientLead {
  id: string;
  name: string;
  company?: string;
  contact: string;
  source: string;
  stage: LeadStage;
  estimatedValue: number; // INR
  notes?: string;
  nextFollowUp?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuotationPayment {
  id: string;
  clientId?: string;
  clientName: string;
  projectTitle: string;
  type: 'quotation' | 'invoice';
  amount: number; // INR
  status: 'draft' | 'sent' | 'accepted' | 'paid' | 'pending' | 'overdue';
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  syncedToFinance?: boolean;
  notes?: string;
}

/* ==================== FINANCE ==================== */
export type TransactionType = 'income' | 'expense' | 'savings';

export interface FinanceTransaction {
  id: string;
  type: TransactionType;
  amount: number; // INR
  category: string;
  title: string;
  date: string; // YYYY-MM-DD
  account: 'UPI' | 'Bank' | 'Cash' | 'Business' | 'Investments';
  isBusiness?: boolean;
  notes?: string;
  createdAt: string;
}

export interface MonthlyBudget {
  id: string;
  month: string; // YYYY-MM
  category: string;
  limitAmount: number; // INR
}

export interface FinancialGoal {
  id: string;
  title: string;
  targetAmount: number; // INR
  currentAmount: number; // INR
  targetDate: string;
  category: 'Emergency' | 'Gear' | 'Education' | 'Travel' | 'Wealth' | 'Business';
  notes?: string;
}

export interface NetWorthItem {
  id: string;
  name: string;
  kind: 'asset' | 'liability';
  category: string;
  amount: number; // INR
  updatedAt: string;
}

/* ==================== FITNESS & HEALTH ==================== */
export interface ExerciseLibraryItem {
  id: string;
  name: string;
  muscleGroup: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Cardio' | 'Self-Defence';
  equipment: string;
  notes?: string;
}

export interface WorkoutExerciseEntry {
  exerciseName: string;
  sets: number;
  reps: string;
  weightKg: number;
}

export interface WorkoutLog {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  type: 'Strength' | 'Calisthenics' | 'Cardio' | 'Mobility' | 'Self-Defence';
  exercises: WorkoutExerciseEntry[];
  intensity: 'Low' | 'Moderate' | 'High';
  notes?: string;
}

export interface SelfDefenceLog {
  id: string;
  date: string;
  discipline: string; // e.g., Boxing, Krav Maga, Grappling, Footwork
  technique: string;
  durationMinutes: number;
  drillsCompleted?: string;
  notes?: string;
}

export interface BodyMetric {
  id: string;
  date: string;
  weightKg?: number;
  chestCm?: number;
  waistCm?: number;
  armCm?: number;
  thighCm?: number;
  notes?: string;
}

export interface NutritionSleepLog {
  id: string;
  date: string;
  calories?: number;
  proteinG?: number;
  waterLiters?: number;
  mealsNotes?: string;
  sleepHours?: number;
  sleepQuality?: number; // 1..5
}

export interface FitnessGoal {
  id: string;
  title: string;
  currentValue: string;
  targetValue: string;
  targetDate: string;
  achieved: boolean;
}

/* ==================== YOUTUBE & CONTENT ==================== */
export type VideoStage =
  | 'idea'
  | 'research'
  | 'scripting'
  | 'recording'
  | 'editing'
  | 'thumbnail'
  | 'scheduled'
  | 'published';

export interface YouTubeVideo {
  id: string;
  title: string;
  series: string;
  stage: VideoStage;
  scheduledDate?: string;
  publishedDate?: string;
  researchNotes?: string;
  script?: string;
  editingDone: boolean;
  thumbnailDone: boolean;
  views: number;
  likes: number;
  comments: number;
  subscribersGained: number;
  videoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChannelSnapshot {
  id: string;
  date: string;
  subscribers: number;
  totalViews: number;
  watchHours?: number;
}

/* ==================== LIFE & FREEDOM ==================== */
export interface TravelPlace {
  id: string;
  place: string;
  region: 'Assam' | 'Northeast India' | 'India' | 'International';
  status: 'bucket' | 'planned' | 'visited';
  estimatedBudget: number;
  actualSpent: number;
  plannedDate?: string;
  experience?: string;
}

export interface TravelExpense {
  id: string;
  placeId?: string;
  tripName: string;
  category: 'Transport' | 'Stay' | 'Food' | 'Activity' | 'Gear' | 'Other';
  amount: number;
  date: string;
  notes?: string;
}

export interface BookResource {
  id: string;
  title: string;
  author: string;
  kind: 'Book' | 'Course' | 'Article' | 'Podcast' | 'Video';
  category: string;
  status: 'queued' | 'reading' | 'completed';
  rating?: number; // 1..5
  takeaways?: string;
  link?: string;
  updatedAt: string;
}

export interface DreamAchievement {
  id: string;
  kind: 'dream' | 'achievement';
  title: string;
  category: string;
  date?: string;
  description: string;
  achieved?: boolean;
}

/* ==================== REVIEWS & JOURNAL ==================== */
export type ReviewPeriod = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export interface ReviewEntry {
  id: string;
  period: ReviewPeriod;
  periodKey: string; // e.g. 2026-12-31, 2026-W53, 2026-12, 2026-Q4, 2026
  mood?: number; // 1..5
  energy?: number; // 1..5
  accomplished: string;
  learned: string;
  wentWrong: string;
  toImprove: string;
  prioritiesTomorrow: string;
  gratitude?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DecisionEntry {
  id: string;
  date: string;
  title: string;
  context: string;
  optionsConsidered: string;
  decisionMade: string;
  expectedOutcome: string;
  reviewDate?: string;
  actualOutcome?: string;
  status: 'active' | 'reviewed';
}

/* ==================== GROWTH PLANNER (NOTION) ==================== */
export interface HabitTrackerItem {
  id: string;
  name: string;
  weekKey: string; // e.g. 2027-W01
  target: number; // days per week (1..7)
  days: {
    Mon: boolean;
    Tue: boolean;
    Wed: boolean;
    Thu: boolean;
    Fri: boolean;
    Sat: boolean;
    Sun: boolean;
  };
  order?: number;
}

export interface ActionChecklistItem {
  text: string;
  done: boolean;
}

export interface DailyActionPlan {
  date: string; // YYYY-MM-DD (primary key)
  mood?: 1 | 2 | 3 | 4 | 5;
  successList: ActionChecklistItem[];
  notToDoList: ActionChecklistItem[];
  gratitude: string[];
  makeTodayGreat: string[];
  affirmations: string[];
  lifePurpose: string;
  updatedAt: string;
}

export interface ProblemNote {
  id: string;
  date: string;
  problem: string;
  whyHappened: string;
  solution: string;
  resolved: boolean;
}

/* ==================== PROFILE & SETTINGS ==================== */
export interface UserProfile {
  key: 'profile';
  name: string;
  tagline: string;
  location: string;
  education: string;
  career: string;
  currency: 'INR';
  longTermDream: string;
  priorities: string[];
  pinEnabled: boolean;
  pinHash?: string;
  pinSalt?: string;
  theme: 'light' | 'dark' | 'system';
  lastBackupAt?: string;
  seeded?: boolean;
}

export interface LifeOSBackupPayload {
  app: 'NIKHIL_PAHARIA_LIFE_OS';
  schemaVersion: number;
  exportedAt: string;
  data: Record<string, unknown[]>;
}
