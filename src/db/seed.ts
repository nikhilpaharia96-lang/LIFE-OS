import { db, DEFAULT_PROFILE, ALL_BACKUP_TABLES } from './database';
import { syncNotionGrowthPlanner } from './notionSync';
import { currentMonthISO, currentWeekKey, offsetDateISO, todayISO } from '../utils/format';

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

export async function seedInitialData(forceReset = false): Promise<void> {
  const today = todayISO();
  const now = new Date().toISOString();
  const month = currentMonthISO();
  const prevMonthDate = new Date();
  prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
  const prevMonth = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
  const prev2Date = new Date();
  prev2Date.setMonth(prev2Date.getMonth() - 2);
  const prev2Month = `${prev2Date.getFullYear()}-${String(prev2Date.getMonth() + 1).padStart(2, '0')}`;

  await db.transaction('rw', ALL_BACKUP_TABLES.map((t) => db.table(t)), async () => {
    if (forceReset) {
      for (const name of ALL_BACKUP_TABLES) {
        await db.table(name).clear();
      }
    }

    await db.settings.put({ ...DEFAULT_PROFILE, seeded: true });

    // 1. GOALS
    await db.goals.bulkPut([
      {
        id: 'goal_sem4',
        title: 'Score 8.5+ SGPA in B.Sc Chemistry 4th Sem',
        category: 'Education',
        horizon: 'Quarterly',
        targetDate: offsetDateISO(110),
        progress: 48,
        metricLabel: 'Target 8.5 SGPA',
        status: 'active',
        notes: 'Turn every RED syllabus topic into GREEN before internal exams.',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'goal_freelance',
        title: 'Earn ₹25,000/month from Web Development Freelancing',
        category: 'Career & Dev',
        horizon: 'Yearly',
        targetDate: offsetDateISO(210),
        progress: 42,
        metricLabel: '₹10.5k / ₹25k avg',
        status: 'active',
        notes: 'Close 2 recurring business website or dashboard clients every quarter.',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'goal_fitness',
        title: 'Build Lean Strength & Master Basic Striking',
        category: 'Fitness',
        horizon: 'Yearly',
        targetDate: offsetDateISO(180),
        progress: 35,
        metricLabel: '4 workouts + 2 self-defence/wk',
        status: 'active',
        notes: 'Consistent progressive overload, 7.5h sleep, clean high-protein Assam diet.',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'goal_yt',
        title: 'Reach 1,000 Subscribers on YouTube',
        category: 'YouTube',
        horizon: 'Yearly',
        targetDate: offsetDateISO(270),
        progress: 24,
        metricLabel: '240 / 1,000 subs',
        status: 'active',
        notes: 'Ship 1 high-value coding/student-productivity video every week.',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'goal_wealth',
        title: 'Build First ₹1,00,000 Emergency & Growth Fund',
        category: 'Finance',
        horizon: 'Yearly',
        targetDate: offsetDateISO(320),
        progress: 38,
        metricLabel: 'Foundation for ₹1 Cr dream',
        status: 'active',
        notes: 'Save 40%+ of every freelance invoice automatically.',
        createdAt: now,
        updatedAt: now
      }
    ]);

    // 2. EDUCATION (B.Sc Chemistry 4th Sem)
    await db.semesters.bulkPut([
      {
        id: 'sem_4',
        name: '4th Semester',
        term: 'B.Sc Chemistry Major',
        isCurrent: true,
        targetSGPA: 8.5,
        notes: 'Core papers: Organic, Inorganic, Physical + Practical Lab.'
      },
      {
        id: 'sem_3',
        name: '3rd Semester',
        term: 'B.Sc Chemistry Major',
        isCurrent: false,
        targetSGPA: 8.2,
        achievedSGPA: 8.0,
        notes: 'Completed successfully.'
      }
    ]);

    await db.subjects.bulkPut([
      { id: 'sub_org', semesterId: 'sem_4', code: 'CHEM-401', name: 'Organic Chemistry IV', branch: 'Organic', credits: 4, professor: 'Dr. Baruah', notes: 'Focus on named reactions & stereochemistry mechanisms.' },
      { id: 'sub_inorg', semesterId: 'sem_4', code: 'CHEM-402', name: 'Inorganic Chemistry IV', branch: 'Inorganic', credits: 4, professor: 'Dr. Kalita', notes: 'Coordination compounds & d-block chemistry.' },
      { id: 'sub_phys', semesterId: 'sem_4', code: 'CHEM-403', name: 'Physical Chemistry IV', branch: 'Physical', credits: 4, professor: 'Dr. Das', notes: 'Electrochemistry, thermodynamics & numericals.' },
      { id: 'sub_anal', semesterId: 'sem_4', code: 'CHEM-404', name: 'Analytical & Lab Methods', branch: 'Analytical', credits: 4, professor: 'Prof. Sharma', notes: 'Titrimetry, spectroscopy & error analysis.' }
    ]);

    await db.syllabusTopics.bulkPut([
      { id: 'top_1', subjectId: 'sub_org', unit: 'Unit 1', title: 'Carboxylic Acids & Derivatives', status: 'green', completed: true, revisionCount: 3, lastRevised: offsetDateISO(-3), pyqImportant: true },
      { id: 'top_2', subjectId: 'sub_org', unit: 'Unit 2', title: 'Amines & Diazonium Salts', status: 'yellow', completed: true, revisionCount: 1, lastRevised: offsetDateISO(-7), pyqImportant: true },
      { id: 'top_3', subjectId: 'sub_org', unit: 'Unit 3', title: 'Heterocyclic Compounds (Pyrrole, Furan, Thiophene)', status: 'red', completed: false, revisionCount: 0, pyqImportant: true, notes: 'Practice electrophilic substitution reactivity order.' },
      { id: 'top_4', subjectId: 'sub_inorg', unit: 'Unit 1', title: 'Crystal Field Theory (CFT)', status: 'green', completed: true, revisionCount: 2, lastRevised: offsetDateISO(-2), pyqImportant: true },
      { id: 'top_5', subjectId: 'sub_inorg', unit: 'Unit 2', title: 'Isomerism in Coordination Complexes', status: 'yellow', completed: true, revisionCount: 1, lastRevised: offsetDateISO(-5) },
      { id: 'top_6', subjectId: 'sub_inorg', unit: 'Unit 3', title: 'Lanthanides & Actinides Contraction', status: 'red', completed: false, revisionCount: 0, notes: 'Compare magnetic moments and oxidation states.' },
      { id: 'top_7', subjectId: 'sub_phys', unit: 'Unit 1', title: 'Conductance & Kohlrausch Law', status: 'green', completed: true, revisionCount: 2, lastRevised: offsetDateISO(-4), pyqImportant: true },
      { id: 'top_8', subjectId: 'sub_phys', unit: 'Unit 2', title: 'Nernst Equation & EMF Numericals', status: 'yellow', completed: false, revisionCount: 1, pyqImportant: true, notes: 'Solve 15 PYQ numericals this week.' },
      { id: 'top_9', subjectId: 'sub_phys', unit: 'Unit 3', title: 'Phase Equilibria & Clausius-Clapeyron', status: 'red', completed: false, revisionCount: 0 },
      { id: 'top_10', subjectId: 'sub_anal', unit: 'Unit 1', title: 'UV-Visible Spectroscopy (Beer-Lambert Law)', status: 'green', completed: true, revisionCount: 2, lastRevised: offsetDateISO(-1) },
      { id: 'top_11', subjectId: 'sub_anal', unit: 'Unit 2', title: 'Complexometric EDTA Titration', status: 'yellow', completed: true, revisionCount: 1, pyqImportant: true }
    ]);

    await db.studySessions.bulkPut([
      { id: 'ss_1', subjectId: 'sub_org', topicTitle: 'Carboxylic Acids Mechanisms', date: today, durationMinutes: 75, focusRating: 5, notes: 'Revised esterification & Hofmann rearrangement.', createdAt: now },
      { id: 'ss_2', subjectId: 'sub_phys', topicTitle: 'Nernst Equation Numericals', date: offsetDateISO(-1), durationMinutes: 90, focusRating: 4, notes: 'Solved 8 problems from past paper.', createdAt: now },
      { id: 'ss_3', subjectId: 'sub_inorg', topicTitle: 'Crystal Field Stabilization Energy', date: offsetDateISO(-2), durationMinutes: 60, focusRating: 4, notes: 'Octahedral vs tetrahedral splitting diagrams.', createdAt: now },
      { id: 'ss_4', subjectId: 'sub_anal', topicTitle: 'Beer-Lambert Deviations', date: offsetDateISO(-4), durationMinutes: 50, focusRating: 5, notes: 'Crisp short notes prepared.', createdAt: now },
      { id: 'ss_5', subjectId: 'sub_org', topicTitle: 'Diazonium Coupling Reactions', date: offsetDateISO(-5), durationMinutes: 65, focusRating: 4, notes: 'Memorized Sandmeyer & Gattermann.', createdAt: now }
    ]);

    await db.academicNotes.bulkPut([
      { id: 'an_1', subjectId: 'sub_org', type: 'pyq', title: 'Explain aromaticity order: Benzene > Thiophene > Pyrrole > Furan', yearOrExp: '2024 PYQ', content: 'Compare resonance energy (36, 29, 21, 16 kcal/mol) and electronegativity of heteroatoms O > N > S.', tags: 'aromaticity,5-marks', solved: false, createdAt: now, updatedAt: now },
      { id: 'an_2', subjectId: 'sub_phys', type: 'note', title: 'Kohlrausch Law Formula Sheet', yearOrExp: 'Unit 1', content: 'Λ°m = ν+λ°+ + ν-λ°-. Degree of dissociation α = Λm / Λ°m. Useful for weak electrolytes like CH3COOH.', tags: 'formula,numericals', solved: true, createdAt: now, updatedAt: now },
      { id: 'an_3', subjectId: 'sub_anal', type: 'practical', title: 'Estimation of Hardness of Water using EDTA', yearOrExp: 'Lab Exp #3', content: 'Indicator: Eriochrome Black T (EBT). Buffer: NH4Cl + NH4OH (pH 10). Endpoint: Wine red to sky blue.', tags: 'titration,lab', solved: true, createdAt: now, updatedAt: now }
    ]);

    await db.exams.bulkPut([
      { id: 'ex_1', subjectId: 'sub_org', kind: 'exam', title: 'Organic Chemistry Internal Test', date: offsetDateISO(12), time: '10:00 AM', venue: 'Room 204', maxMarks: 30, status: 'upcoming', notes: 'Units 1–2 covered.' },
      { id: 'ex_2', subjectId: 'sub_phys', kind: 'exam', title: 'Physical Chemistry Internal Test', date: offsetDateISO(18), time: '11:30 AM', venue: 'Room 201', maxMarks: 30, status: 'upcoming', notes: 'Focus heavily on Nernst & conductance numericals.' },
      { id: 'ex_3', subjectId: 'sub_inorg', kind: 'mock', title: 'CFT & Coordination Mock Test', date: offsetDateISO(-6), maxMarks: 50, scoredMarks: 41, status: 'completed', notes: 'Need sharper precision on spectrochemical series.' },
      { id: 'ex_4', subjectId: 'sub_org', kind: 'mock', title: 'Carbonyl & Acids Mock Test', date: offsetDateISO(-12), maxMarks: 50, scoredMarks: 44, status: 'completed', notes: 'Strong command over named mechanisms.' }
    ]);

    // 3. CENTRAL TASKS
    await db.tasks.bulkPut([
      { id: 't_1', title: 'Master Heterocyclic aromaticity & 5 PYQs', category: 'Education', priority: 'urgent', status: 'in_progress', dueDate: today, goalId: 'goal_sem4', isBigThree: true, isMIT: true, notes: 'Focus on Pyrrole, Furan, Thiophene comparison table.', createdAt: now, updatedAt: now },
      { id: 't_2', title: 'Send revised quote to Guwahati Dental Studio', category: 'Freelancing', priority: 'high', status: 'todo', dueDate: today, goalId: 'goal_freelance', projectId: 'proj_2', isBigThree: true, notes: 'Include maintenance add-on at ₹1,500/month.', createdAt: now, updatedAt: now },
      { id: 't_3', title: 'Complete Upper Body Strength + 20m Boxing Footwork', category: 'Fitness', priority: 'high', status: 'todo', dueDate: today, goalId: 'goal_fitness', isBigThree: true, createdAt: now, updatedAt: now },
      { id: 't_4', title: 'Log today’s expenses & review monthly budget', category: 'Finance', priority: 'medium', status: 'completed', dueDate: today, goalId: 'goal_wealth', completedAt: now, createdAt: now, updatedAt: now },
      { id: 't_5', title: 'Draft script outline for "How I Balance Chemistry + Coding"', category: 'YouTube', priority: 'medium', status: 'todo', dueDate: offsetDateISO(1), goalId: 'goal_yt', createdAt: now, updatedAt: now },
      { id: 't_6', title: 'Solve 10 Nernst equation numericals', category: 'Education', priority: 'high', status: 'todo', dueDate: offsetDateISO(2), goalId: 'goal_sem4', createdAt: now, updatedAt: now },
      { id: 't_7', title: 'Follow up with Assam Tea Direct on booking form', category: 'Freelancing', priority: 'medium', status: 'todo', dueDate: offsetDateISO(-1), goalId: 'goal_freelance', notes: 'Overdue follow-up from yesterday.', createdAt: now, updatedAt: now },
      { id: 't_8', title: 'Update Life OS backup JSON to Google Drive folder', category: 'Personal', priority: 'low', status: 'completed', dueDate: offsetDateISO(-2), completedAt: now, createdAt: now, updatedAt: now }
    ]);

    // 4. SKILLS & BUSINESS
    await db.skills.bulkPut([
      { id: 'sk_1', name: 'React + TypeScript', area: 'Frontend', stage: 'Production', practicalAchievements: 'Built NIKHIL LIFE OS offline PWA, 2 client business sites, custom dashboard components with zero runtime errors.', resources: 'React 19 docs, TS Handbook', updatedAt: now },
      { id: 'sk_2', name: 'Tailwind CSS & UI Systems', area: 'Frontend', stage: 'Production', practicalAchievements: 'Designed responsive mobile-first layouts with dark mode, glassmorphism, and bottom-nav UX.', updatedAt: now },
      { id: 'sk_3', name: 'Node.js & REST APIs', area: 'Backend', stage: 'Shipped', practicalAchievements: 'Shipped contact/lead webhook APIs, JWT auth flows, and CRUD API backends.', updatedAt: now },
      { id: 'sk_4', name: 'IndexedDB / Dexie.js & PWA', area: 'Mobile/PWA', stage: 'Production', practicalAchievements: 'Built full offline-first storage schema, service worker precaching, and JSON backup/restore engine.', updatedAt: now },
      { id: 'sk_5', name: 'PostgreSQL / SQL Modelling', area: 'Database', stage: 'Practicing', practicalAchievements: 'Designing normalized relational schemas with foreign keys and query indexing.', updatedAt: now }
    ]);

    await db.roadmapSteps.bulkPut([
      { id: 'rm_1', phase: 'Phase 1', title: 'Strong Frontend & PWA Mastery', description: 'Build 3 crisp offline-first React + TypeScript apps.', status: 'completed' },
      { id: 'rm_2', phase: 'Phase 2', title: 'Backend + Auth + Databases', description: 'Deploy full-stack Node/Express + PostgreSQL apps with validation & security.', status: 'learning', targetDate: offsetDateISO(45) },
      { id: 'rm_3', phase: 'Phase 3', title: 'High-Ticket Freelance Systems', description: 'Productize web packages for clinics, institutes & local businesses in Assam.', status: 'learning', targetDate: offsetDateISO(90) },
      { id: 'rm_4', phase: 'Phase 4', title: 'Launch First Micro-SaaS', description: 'Solve one real recurring pain point with subscription revenue.', status: 'planned', targetDate: offsetDateISO(180) }
    ]);

    await db.projects.bulkPut([
      { id: 'proj_1', name: 'NIKHIL PAHARIA — LIFE OS', type: 'Personal', techStack: 'React, TS, Tailwind, Dexie, PWA', status: 'live', description: 'Private offline-first Life OS built exclusively for Android.', featuredInPortfolio: true, startedAt: today, updatedAt: now },
      { id: 'proj_2', name: 'Guwahati Dental Studio Website', type: 'Client', techStack: 'React, Vite, Tailwind', status: 'building', clientId: 'cl_1', description: 'Fast mobile-first clinic website with WhatsApp appointment booking.', featuredInPortfolio: true, startedAt: offsetDateISO(-14), updatedAt: now },
      { id: 'proj_3', name: 'Assam Study Hub Portal', type: 'Portfolio', techStack: 'React, TypeScript, IndexedDB', status: 'idea', description: 'Curated B.Sc Chemistry notes & PYQ tracker concept.', featuredInPortfolio: false, updatedAt: now }
    ]);

    await db.clients.bulkPut([
      { id: 'cl_1', name: 'Dr. R. Hazarika', company: 'Guwahati Dental Studio', contact: '+91 98XXX XXXXX', source: 'Local Referral', stage: 'proposal', estimatedValue: 18000, nextFollowUp: today, notes: 'Interested in SEO-ready site + monthly updates.', createdAt: now, updatedAt: now },
      { id: 'cl_2', name: 'A. Bora', company: 'Assam Tea Direct', contact: 'bora@example.com', source: 'Instagram DM', stage: 'active', estimatedValue: 12000, nextFollowUp: offsetDateISO(3), notes: 'Phase 1 landing page paid, Phase 2 catalog in review.', createdAt: now, updatedAt: now },
      { id: 'cl_3', name: 'K. Deka', company: 'Deka Coaching Centre', contact: '+91 94XXX XXXXX', source: 'Cold Outreach', stage: 'contacted', estimatedValue: 15000, nextFollowUp: offsetDateISO(5), notes: 'Asked for demo of student fee/notice portal.', createdAt: now, updatedAt: now }
    ]);

    await db.quotations.bulkPut([
      { id: 'q_1', clientId: 'cl_2', clientName: 'Assam Tea Direct', projectTitle: 'Phase 1 Storefront Landing Page', type: 'invoice', amount: 8500, status: 'paid', issueDate: offsetDateISO(-22), dueDate: offsetDateISO(-12), paidDate: offsetDateISO(-10), syncedToFinance: true },
      { id: 'q_2', clientId: 'cl_2', clientName: 'Assam Tea Direct', projectTitle: 'Phase 2 Product Catalog', type: 'invoice', amount: 6500, status: 'pending', issueDate: offsetDateISO(-4), dueDate: offsetDateISO(6), notes: 'Balance upon staging sign-off.' },
      { id: 'q_3', clientId: 'cl_1', clientName: 'Guwahati Dental Studio', projectTitle: 'Responsive Clinic Site + Booking', type: 'quotation', amount: 18000, status: 'sent', issueDate: offsetDateISO(-2), dueDate: offsetDateISO(5) }
    ]);

    // 5. FINANCE (INR)
    await db.transactions.bulkPut([
      { id: 'tx_1', type: 'income', amount: 8500, category: 'Freelancing', title: 'Assam Tea Direct — Phase 1', date: offsetDateISO(-10), account: 'Business', isBusiness: true, createdAt: now },
      { id: 'tx_2', type: 'income', amount: 4000, category: 'Tutoring', title: 'Chemistry Tuition Batch', date: offsetDateISO(-6), account: 'UPI', isBusiness: false, createdAt: now },
      { id: 'tx_3', type: 'expense', amount: 1250, category: 'Food & Mess', title: 'Groceries & High-Protein Supplies', date: offsetDateISO(-5), account: 'UPI', isBusiness: false, createdAt: now },
      { id: 'tx_4', type: 'expense', amount: 499, category: 'Software & Tools', title: 'Domain Renewal Reserve', date: offsetDateISO(-3), account: 'Business', isBusiness: true, createdAt: now },
      { id: 'tx_5', type: 'expense', amount: 620, category: 'Education', title: 'Chemistry Lab Manual & Printouts', date: offsetDateISO(-2), account: 'Cash', isBusiness: false, createdAt: now },
      { id: 'tx_6', type: 'expense', amount: 340, category: 'Transport', title: 'College Commute & Fuel', date: offsetDateISO(-1), account: 'UPI', isBusiness: false, createdAt: now },
      { id: 'tx_7', type: 'savings', amount: 3500, category: 'Emergency Fund', title: 'Monthly Auto-Save Transfer', date: offsetDateISO(-1), account: 'Bank', isBusiness: false, createdAt: now },
      // Previous month data for rich charts
      { id: 'tx_8', type: 'income', amount: 14000, category: 'Freelancing', title: 'Local Business Web Rebuild', date: `${prevMonth}-14`, account: 'Business', isBusiness: true, createdAt: now },
      { id: 'tx_9', type: 'expense', amount: 4800, category: 'Food & Mess', title: 'Monthly Food & Essentials', date: `${prevMonth}-18`, account: 'UPI', isBusiness: false, createdAt: now },
      { id: 'tx_10', type: 'savings', amount: 5000, category: 'Emergency Fund', title: 'Previous Month Savings', date: `${prevMonth}-25`, account: 'Bank', isBusiness: false, createdAt: now },
      { id: 'tx_11', type: 'income', amount: 9500, category: 'Freelancing', title: 'Portfolio & Landing Page Project', date: `${prev2Month}-11`, account: 'Business', isBusiness: true, createdAt: now },
      { id: 'tx_12', type: 'expense', amount: 3900, category: 'Food & Mess', title: 'Monthly Food & Travel', date: `${prev2Month}-20`, account: 'UPI', isBusiness: false, createdAt: now }
    ]);

    await db.budgets.bulkPut([
      { id: 'b_1', month, category: 'Food & Mess', limitAmount: 4500 },
      { id: 'b_2', month, category: 'Education', limitAmount: 1500 },
      { id: 'b_3', month, category: 'Transport', limitAmount: 1200 },
      { id: 'b_4', month, category: 'Software & Tools', limitAmount: 1000 },
      { id: 'b_5', month, category: 'Fitness', limitAmount: 1500 }
    ]);

    await db.financialGoals.bulkPut([
      { id: 'fg_1', title: 'Emergency Fund (6 Months)', targetAmount: 60000, currentAmount: 24500, targetDate: offsetDateISO(180), category: 'Emergency' },
      { id: 'fg_2', title: 'Upgrade Dev Laptop & Mic Setup', targetAmount: 85000, currentAmount: 18000, targetDate: offsetDateISO(270), category: 'Gear' },
      { id: 'fg_3', title: 'First ₹1 Crore (Millionaire Milestone)', targetAmount: 10000000, currentAmount: 42500, targetDate: '2035-12-31', category: 'Wealth', notes: 'Long-term north star. Build skills → cashflow → equity & assets.' }
    ]);

    await db.netWorthItems.bulkPut([
      { id: 'nw_1', name: 'Savings Bank Account', kind: 'asset', category: 'Cash & Bank', amount: 24500, updatedAt: now },
      { id: 'nw_2', name: 'Emergency Mutual Fund / SIP', kind: 'asset', category: 'Investments', amount: 18000, updatedAt: now },
      { id: 'nw_3', name: 'Pending Client Receivables', kind: 'asset', category: 'Business', amount: 6500, updatedAt: now },
      { id: 'nw_4', name: 'No Debt — Keep It Zero', kind: 'liability', category: 'Other', amount: 0, updatedAt: now }
    ]);

    // 6. FITNESS & HEALTH
    await db.exercises.bulkPut([
      { id: 'e_1', name: 'Push-Ups (Weighted / Tempo)', muscleGroup: 'Chest', equipment: 'Bodyweight' },
      { id: 'e_2', name: 'Pull-Ups', muscleGroup: 'Back', equipment: 'Pull-up Bar' },
      { id: 'e_3', name: 'Goblet / Barbell Squats', muscleGroup: 'Legs', equipment: 'Dumbbell / Barbell' },
      { id: 'e_4', name: 'Overhead Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Dumbbells' },
      { id: 'e_5', name: 'Plank & Hanging Knee Raises', muscleGroup: 'Core', equipment: 'Bodyweight' },
      { id: 'e_6', name: 'Shadow Boxing Intervals', muscleGroup: 'Self-Defence', equipment: 'None' }
    ]);

    await db.workouts.bulkPut([
      {
        id: 'w_1',
        title: 'Upper Body Strength',
        date: offsetDateISO(-1),
        durationMinutes: 50,
        type: 'Strength',
        intensity: 'High',
        exercises: [
          { exerciseName: 'Push-Ups (Weighted / Tempo)', sets: 4, reps: '15', weightKg: 0 },
          { exerciseName: 'Pull-Ups', sets: 4, reps: '8', weightKg: 0 },
          { exerciseName: 'Overhead Shoulder Press', sets: 3, reps: '12', weightKg: 10 }
        ],
        notes: 'Clean form, controlled negatives.'
      },
      {
        id: 'w_2',
        title: 'Lower Body & Conditioning',
        date: offsetDateISO(-3),
        durationMinutes: 45,
        type: 'Strength',
        intensity: 'Moderate',
        exercises: [
          { exerciseName: 'Goblet / Barbell Squats', sets: 4, reps: '15', weightKg: 16 },
          { exerciseName: 'Plank & Hanging Knee Raises', sets: 3, reps: '60s', weightKg: 0 }
        ]
      }
    ]);

    await db.selfDefenceLogs.bulkPut([
      { id: 'sd_1', date: offsetDateISO(-2), discipline: 'Boxing & Footwork', technique: 'Jab-Cross-Slip-Roll Combo', durationMinutes: 30, drillsCompleted: '5 × 3-min shadow boxing rounds', notes: 'Keep chin tucked and rear hand glued to jaw.' }
    ]);

    await db.bodyMetrics.bulkPut([
      { id: 'bm_1', date: offsetDateISO(-21), weightKg: 66.8, waistCm: 79, chestCm: 94 },
      { id: 'bm_2', date: offsetDateISO(-10), weightKg: 66.2, waistCm: 78.2, chestCm: 94.5 },
      { id: 'bm_3', date: today, weightKg: 65.8, waistCm: 77.8, chestCm: 95 }
    ]);

    await db.nutritionSleep.bulkPut([
      { id: 'ns_1', date: today, calories: 2250, proteinG: 95, waterLiters: 3.2, mealsNotes: 'Eggs + oats, rice-dal-fish, paneer/sprouts', sleepHours: 7.5, sleepQuality: 4 },
      { id: 'ns_2', date: offsetDateISO(-1), calories: 2150, proteinG: 88, waterLiters: 3.0, mealsNotes: 'Clean home meals + banana post-workout', sleepHours: 7.0, sleepQuality: 4 }
    ]);

    await db.fitnessGoals.bulkPut([
      { id: 'fitg_1', title: '15 Strict Pull-Ups in One Set', currentValue: '8 reps', targetValue: '15 reps', targetDate: offsetDateISO(120), achieved: false },
      { id: 'fitg_2', title: 'Run 5K Under 24 Minutes', currentValue: '27:40', targetValue: '24:00', targetDate: offsetDateISO(150), achieved: false }
    ]);

    // 7. YOUTUBE & CONTENT
    await db.videos.bulkPut([
      { id: 'v_1', title: 'I Built My Own Private Life OS App (Offline PWA)', series: 'Build in Public', stage: 'editing', scheduledDate: offsetDateISO(4), editingDone: false, thumbnailDone: true, researchNotes: 'Show Android install, Dexie offline mode, Chemistry + INR dashboard.', script: 'Hook: Why I stopped juggling 7 apps and coded my own Life OS.\nSection 1: Dashboard...\nSection 2: Chemistry tracker...', views: 0, likes: 0, comments: 0, subscribersGained: 0, createdAt: now, updatedAt: now },
      { id: 'v_2', title: 'How I Balance B.Sc Chemistry + Full-Stack Coding', series: 'Student Productivity', stage: 'scripting', scheduledDate: offsetDateISO(11), editingDone: false, thumbnailDone: false, researchNotes: 'Time blocking, green/yellow/red revision system.', views: 0, likes: 0, comments: 0, subscribersGained: 0, createdAt: now, updatedAt: now },
      { id: 'v_3', title: 'Roadmap to First Freelance Web Client in India', series: 'Freelancing', stage: 'idea', editingDone: false, thumbnailDone: false, views: 0, likes: 0, comments: 0, subscribersGained: 0, createdAt: now, updatedAt: now },
      { id: 'v_4', title: '5 Free Tools Every CS & Self-Taught Dev Needs', series: 'Web Dev', stage: 'published', publishedDate: offsetDateISO(-15), editingDone: true, thumbnailDone: true, views: 1420, likes: 98, comments: 19, subscribersGained: 42, createdAt: now, updatedAt: now },
      { id: 'v_5', title: 'Why I Switched to Offline-First Apps in College', series: 'Tech', stage: 'published', publishedDate: offsetDateISO(-32), editingDone: true, thumbnailDone: true, views: 890, likes: 64, comments: 12, subscribersGained: 28, createdAt: now, updatedAt: now }
    ]);

    await db.channelSnapshots.bulkPut([
      { id: 'cs_1', date: offsetDateISO(-60), subscribers: 145, totalViews: 3200 },
      { id: 'cs_2', date: offsetDateISO(-30), subscribers: 182, totalViews: 4950 },
      { id: 'cs_3', date: today, subscribers: 240, totalViews: 7260 }
    ]);

    // 8. LIFE & FREEDOM
    await db.travelPlaces.bulkPut([
      { id: 'tr_1', place: 'Tawang Monastery & Sela Pass', region: 'Northeast India', status: 'planned', estimatedBudget: 12000, actualSpent: 0, plannedDate: offsetDateISO(140), experience: 'Winter mountain independence trip.' },
      { id: 'tr_2', place: 'Kaziranga National Park', region: 'Assam', status: 'visited', estimatedBudget: 3500, actualSpent: 3200, experience: 'Sunrise jeep safari and one-horned rhinos.' },
      { id: 'tr_3', place: 'Meghalaya — Dawki & Sohra', region: 'Northeast India', status: 'bucket', estimatedBudget: 8500, actualSpent: 0 },
      { id: 'tr_4', place: 'Ladakh Bike Expedition', region: 'India', status: 'bucket', estimatedBudget: 38000, actualSpent: 0 },
      { id: 'tr_5', place: 'Tokyo & Kyoto', region: 'International', status: 'bucket', estimatedBudget: 160000, actualSpent: 0 }
    ]);

    await db.travelExpenses.bulkPut([
      { id: 'te_1', placeId: 'tr_2', tripName: 'Kaziranga Weekend Safari', category: 'Activity', amount: 1800, date: offsetDateISO(-40), notes: 'Jeep safari pass.' },
      { id: 'te_2', placeId: 'tr_2', tripName: 'Kaziranga Weekend Safari', category: 'Food', amount: 900, date: offsetDateISO(-40) },
      { id: 'te_3', placeId: 'tr_2', tripName: 'Kaziranga Weekend Safari', category: 'Transport', amount: 500, date: offsetDateISO(-40) }
    ]);

    await db.books.bulkPut([
      { id: 'bk_1', title: 'Atomic Habits', author: 'James Clear', kind: 'Book', category: 'Habits', status: 'completed', rating: 5, takeaways: 'Small 1% daily systems beat occasional intensity.', updatedAt: now },
      { id: 'bk_2', title: 'The Psychology of Money', author: 'Morgan Housel', kind: 'Book', category: 'Finance', status: 'reading', rating: 5, takeaways: 'Wealth is what you don’t see. Compounding rewards patience.', updatedAt: now },
      { id: 'bk_3', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', kind: 'Book', category: 'Engineering', status: 'queued', updatedAt: now }
    ]);

    await db.dreams.bulkPut([
      { id: 'dr_1', kind: 'dream', title: 'Achieve Financial Freedom & Millionaire Status', category: 'Wealth', description: 'Build assets and digital businesses that buy complete time independence.', achieved: false },
      { id: 'dr_2', kind: 'dream', title: 'Travel All 7 Sister States of Northeast India', category: 'Travel', description: 'Document culture, mountains, and stories on YouTube.', achieved: false },
      { id: 'dr_3', kind: 'achievement', title: 'Built Personal Offline-First Life OS', category: 'Career & Dev', date: today, description: 'Architected and deployed a complete multi-module Android PWA for 10+ years of use.', achieved: true }
    ]);

    // 9. DAILY LOG & REVIEWS
    await db.reviews.bulkPut([
      {
        id: 'rev_today',
        period: 'daily',
        periodKey: today,
        mood: 4,
        energy: 4,
        accomplished: 'Launched NIKHIL PAHARIA — LIFE OS and cleared 75 minutes of Organic Chemistry revision.',
        learned: 'Offline-first architecture removes friction and makes personal tools genuinely reliable.',
        wentWrong: 'Started studying slightly late after checking messages in the morning.',
        toImprove: 'Keep phone on Do Not Disturb for the first 90 minutes of deep work.',
        prioritiesTomorrow: '1. Heterocyclic PYQs  2. Follow up with dental client  3. Lower body workout.',
        gratitude: 'Health, curiosity, and the freedom to build things from Assam.',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'rev_week',
        period: 'weekly',
        periodKey: currentWeekKey(),
        mood: 4,
        energy: 4,
        accomplished: 'Kept momentum across Chemistry, freelance proposals, and strength training.',
        learned: 'Tracking weak topics in RED makes exam prep crystal clear.',
        wentWrong: 'Underestimated time needed for client revision quotes.',
        toImprove: 'Batch client communication between 5 PM – 6 PM.',
        prioritiesTomorrow: 'Ship 1 YouTube video and turn 2 RED topics into YELLOW/GREEN.',
        createdAt: now,
        updatedAt: now
      }
    ]);

    await db.decisions.bulkPut([
      {
        id: 'dec_1',
        date: today,
        title: 'Build Life OS as Local-First IndexedDB PWA',
        context: 'Needed a private app for the next 10–20 years with zero paid subscriptions.',
        optionsConsidered: 'Notion paid, Firebase cloud app, Google Sheets, Local-first Dexie PWA.',
        decisionMade: 'Local-first React + TypeScript + Dexie.js PWA with JSON backup/restore.',
        expectedOutcome: 'Zero hosting cost, instant speed on Android, 100% privacy, offline reliability.',
        reviewDate: offsetDateISO(90),
        status: 'active'
      }
    ]);
  });

  // Also load Nikhil's real Notion GROWTH PLANNER (1) schedule, habits, exams & goals
  await syncNotionGrowthPlanner().catch(() => {});
}
