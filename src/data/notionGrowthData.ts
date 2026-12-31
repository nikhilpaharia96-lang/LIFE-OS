/**
 * Static reference data extracted from Nikhil Paharia's Notion GROWTH PLANNER (1)
 * (https://app.notion.com/p/2d91fe26715680e286fcf44a1cbfc5ed)
 */

export const NOTION_WEEKLY_TIME_BLOCK: {
  time: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
  fri: string;
  sat: string;
  sun: string;
}[] = [
  { time: '5:30–6:00', mon: '🌅 Utho', tue: '🌅 Utho', wed: '🌅 Utho', thu: '🌅 Utho', fri: '🌅 Utho', sat: '🌅 Utho', sun: '🌅 Utho' },
  { time: '6:00–7:30', mon: '🧪 Chemistry', tue: '🧪 Chemistry', wed: '🧪 Chemistry', thu: '🧪 Chemistry', fri: '🧪 Chemistry', sat: '🧪 PYQs', sun: '🧪 Weak topics' },
  { time: '7:30–8:00', mon: 'Nahana, nashta', tue: 'Nahana, nashta', wed: 'Nahana, nashta', thu: 'Nahana, nashta', fri: 'Nahana, nashta', sat: '🧪 Mock test', sun: 'Nashta' },
  { time: '8:00–9:00', mon: 'College jao', tue: 'College jao', wed: 'College jao', thu: 'College jao', fri: 'College jao', sat: '🧪 Mock test', sun: 'Free' },
  { time: '9:00–10:00', mon: '🏫 Chemistry class', tue: '🏫 College', wed: '🏫 College', thu: '🏫 College', fri: '🏫 College', sat: 'Nashta, break', sun: '🚶 Family' },
  { time: '10:00–12:00', mon: '🏫 College', tue: '🏫 College', wed: '🏫 College', thu: '🏫 College', fri: '🏫 College', sat: '💼 Project', sun: '🚶 Ghoomna' },
  { time: '12:00–1:00', mon: '🏫 MDC (ICT) class', tue: '🏫 College', wed: '🏫 College', thu: '🏫 College', fri: '🏫 College', sat: '💼 Freelance', sun: '🚶 Family' },
  { time: '1:00–3:00', mon: '🏫 College', tue: '🏫 College', wed: '🏫 College', thu: '🏫 College', fri: '🏫 College', sat: '🍛 Lunch, aaram', sun: '🍛 Lunch, aaram' },
  { time: '3:00–4:00', mon: '🍛 Khana, aaram', tue: '🍛 Khana, aaram', wed: '🍛 Khana, aaram', thu: '🍛 Khana, aaram', fri: '🍛 Khana, aaram', sat: '💼 Freelance', sun: '😌 Aaram' },
  { time: '4:00–5:00', mon: '📖 Revision', tue: '📖 Revision', wed: '📖 Revision', thu: '📖 Revision', fri: '📖 Revision', sat: '🎬 Video banao', sun: '😌 Free' },
  { time: '5:00–6:00', mon: '💪 Workout', tue: '🥊 Fight class', wed: '💪 Workout', thu: '🥊 Fight class', fri: '💪 Workout', sat: '🎬 Video banao', sun: '🚶 Walk' },
  { time: '6:00–6:30', mon: '🍌 Snack', tue: '🍌 Snack', wed: '🍌 Snack', thu: '🍌 Snack', fri: '🍌 Snack', sat: '🎬 Edit', sun: '🔁 Weekly Review' },
  { time: '6:30–7:30', mon: '💻 Coding', tue: '💻 Coding', wed: '💻 Coding', thu: '💻 Coding', fri: '💻 Coding', sat: '🎬 Edit', sun: '🗓️ Agle hafte ka plan' },
  { time: '7:30–8:30', mon: '🍽️ Dinner', tue: '🍽️ Dinner', wed: '🍽️ Dinner', thu: '🍽️ Dinner', fri: '🍽️ Dinner', sat: '🍽️ Dinner', sun: '🍽️ Dinner' },
  { time: '8:30–9:30', mon: '🎬 Content + revision', tue: '🎬 Content + revision', wed: '🎬 Content + revision', thu: '🎬 Content + revision', fri: '🎬 Content + revision', sat: '😌 Free', sun: '😌 Free' },
  { time: '9:30–10:00', mon: '📝 Daily Log', tue: '📝 Daily Log', wed: '📝 Daily Log', thu: '📝 Daily Log', fri: '📝 Daily Log', sat: '📝 Daily Log', sun: '📝 Daily Log' },
  { time: '10:00', mon: '😴 Neend', tue: '😴 Neend', wed: '😴 Neend', thu: '😴 Neend', fri: '😴 Neend', sat: '😴 Neend', sun: '😴 Neend' }
];

export const NOTION_MILLIONAIRE_PLAN: { yearAge: string; monthlyTarget: string; focus: string }[] = [
  { yearAge: '1 (20–21)', monthlyTarget: '₹5K–₹15K', focus: 'Web/App dev, side income, YouTube, sales/freelancing, roz 2–3 ghante' },
  { yearAge: '2 (21–22)', monthlyTarget: '₹15K–₹30K', focus: 'Skill quality, compounding' },
  { yearAge: '3 (22–23)', monthlyTarget: '₹30K–₹60K', focus: 'Startup, multiple income sources (kam se kam 2 income source)' },
  { yearAge: '4 (23–24)', monthlyTarget: '₹60K–₹80K', focus: 'Monthly retainer clients, service package, 1–2 logon ki madad' },
  { yearAge: '5 (24–25)', monthlyTarget: '₹80K–₹1M', focus: 'Agency ya apna product, bachat aur investing seekhna (har 6 mahine check)' }
];

export const NOTION_SEM4_EXAMS = [
  { date: '2027-05-03', time: '9:00–10:30 AM', code: 'CHE-SEC-3213', paper: 'Fuel Chemistry', branch: 'Elective' as const },
  { date: '2027-05-05', time: '9:00–11:00 AM', code: 'ICT-MDC-3213', paper: 'ICT-III', branch: 'Elective' as const },
  { date: '2027-05-07', time: '9:00–10:30 AM', code: 'EFE-VAC-3212', paper: 'Environmental Ethics and Forest Ecology', branch: 'Elective' as const },
  { date: '2027-05-25', time: '9:00–11:00 AM', code: 'CHE-MAJ-3214', paper: 'Chemistry-IV', branch: 'Organic' as const },
  { date: '2027-05-28', time: '9:00–11:00 AM', code: 'CHE-MAJ-3224', paper: 'Light-Matter Interaction', branch: 'Physical' as const },
  { date: '2027-05-30', time: '9:00–11:00 AM', code: 'BOT-MIN-3214', paper: 'Lab and Field Techniques in Plant Science', branch: 'Practical' as const }
];

export const NOTION_REVISION_PLAN = [
  { id: 'rp_1', period: 'Jan–Feb 2027', task: 'Sab papers ka syllabus ek baar, major papers pehle' },
  { id: 'rp_2', period: 'March 2027', task: 'Bacha syllabus khatam + pehli revision' },
  { id: 'rp_3', period: '1–15 April', task: 'PYQs aur mock tests, weak topics note karo' },
  { id: 'rp_4', period: '16 April – 7 May', task: 'SEC, MDC, VAC revise (pehle inke exam hain)' },
  { id: 'rp_5', period: '8–24 May', task: 'Chemistry-IV aur Light-Matter par poora focus' },
  { id: 'rp_6', period: '25–30 May', task: 'Agle paper ki revision, Botany ke notes' }
];

export const NOTION_WEEKLY_TARGETS = [
  '15+ ghante padhai',
  '5 ghante coding',
  '3 workout',
  '1 video script ya video',
  '1 Weekly Review'
];

export const NOTION_DEFAULT_HABITS = [
  { name: '🌅 5:30 uthna', target: 6 },
  { name: '🧪 Subah Chemistry', target: 6 },
  { name: '💻 Coding 45 min', target: 5 },
  { name: '💪 Workout / Fight', target: 5 },
  { name: '📵 No random scrolling', target: 6 },
  { name: '📝 Daily Log 9:30', target: 7 },
  { name: '😴 10 baje sona', target: 6 }
];

export const NOTION_DEFAULT_SUCCESS_LIST = [
  'Study 2–3 hours',
  'Coding practice 45–60 min',
  'Workout 30–45 min (training days)',
  '30 min content creation'
];

export const NOTION_DEFAULT_NOT_TODO = [
  'No random Instagram scrolling',
  'No skipping planned workouts',
  'No overthinking'
];

export const NOTION_LIFE_DREAMS = [
  '💰 Become a millionaire',
  '🕊️ Create a life of freedom and growth',
  '✈️ Travel and explore the world',
  '💪 Achieve a fit and attractive body',
  '📱 Build a personal brand / online presence',
  '💼 Build a strong career / business',
  '🚀 Escape average life',
  '🏠 Own a house',
  '🏍️ Own a bike'
];

export const NOTION_HORIZON_GOALS = {
  year: ['Score 85% in exams', 'Earn ₹1 lakh', 'Start Instagram / YouTube', 'Build an app', 'Gain 5–8 kg healthy weight'],
  quarter: ['Complete syllabus (Revision + Practice)', 'Learn web development / editing', 'Build 1–2 projects', 'Gain 2–3 kg', 'Get the first paid client'],
  month: ['Complete 5 chapters', 'Build the first website', 'Upload 2 videos on YouTube', '12 workouts, gain 0.5–1 kg', 'Explore a new location'],
  week: ['Complete 1 chapter', 'Build the first HTML page', 'Write 1 YouTube script', '3 workouts']
};
