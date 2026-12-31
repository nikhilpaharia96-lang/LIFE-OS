/**
 * Starter workout routines adapted from openGym (https://github.com/DuarteSantos8/openGym)
 * License: CC-BY-4.0 — https://opengym.ch/
 */
export interface RoutineExerciseRef {
  exerciseId: string;
  sets: number;
  target: number; // reps, or seconds if timed
  timed?: boolean;
}

export interface RoutineDay {
  key: string;
  name: string;
  exercises: RoutineExerciseRef[];
}

export interface StarterPlan {
  id: string;
  title: string;
  goal: 'strength' | 'muscle' | 'general';
  level: 'beginner' | 'intermediate';
  durationMins: number;
  tags: string[];
  description: string;
  schedule: string;
  days: RoutineDay[];
}

export const OPENGYM_PLANS: StarterPlan[] = [
  {
    id: 'home-bw',
    title: 'Bodyweight at Home',
    goal: 'general',
    level: 'beginner',
    durationMins: 35,
    tags: ['No Equipment', 'Home', 'Calisthenics'],
    description: 'Two alternating sessions for your room floor. Push-ups, squats, rows & planks — zero gym needed.',
    schedule: 'Mon / Wed / Fri',
    days: [
      {
        key: 'home-a',
        name: 'Bodyweight A',
        exercises: [
          { exerciseId: '0662', sets: 3, target: 10 },
          { exerciseId: '1197', sets: 3, target: 15 },
          { exerciseId: '3381', sets: 3, target: 8 },
          { exerciseId: '2471', sets: 3, target: 15 },
          { exerciseId: '0463', sets: 3, target: 40, timed: true }
        ]
      },
      {
        key: 'home-b',
        name: 'Bodyweight B',
        exercises: [
          { exerciseId: '2921', sets: 3, target: 8 },
          { exerciseId: '0781', sets: 3, target: 10 },
          { exerciseId: '0815', sets: 3, target: 10 },
          { exerciseId: '0726', sets: 3, target: 10 },
          { exerciseId: '0715', sets: 3, target: 30, timed: true }
        ]
      }
    ]
  },
  {
    id: 'ppl',
    title: 'Push / Pull / Legs (PPL)',
    goal: 'muscle',
    level: 'intermediate',
    durationMins: 60,
    tags: ['Gym', 'Classic', 'Hypertrophy'],
    description: 'The classic 3-day split: pressing, pulling, and legs with clean recovery between sessions.',
    schedule: 'Mon (Push) / Wed (Pull) / Fri (Legs)',
    days: [
      {
        key: 'push',
        name: 'Push Day',
        exercises: [
          { exerciseId: '0025', sets: 4, target: 8 },
          { exerciseId: '0047', sets: 3, target: 10 },
          { exerciseId: '0426', sets: 3, target: 10 },
          { exerciseId: '0334', sets: 3, target: 12 },
          { exerciseId: '0241', sets: 3, target: 12 },
          { exerciseId: '0251', sets: 3, target: 10 }
        ]
      },
      {
        key: 'pull',
        name: 'Pull Day',
        exercises: [
          { exerciseId: '2330', sets: 4, target: 10 },
          { exerciseId: '0027', sets: 4, target: 8 },
          { exerciseId: '1323', sets: 3, target: 10 },
          { exerciseId: '0031', sets: 3, target: 10 },
          { exerciseId: '0313', sets: 3, target: 12 }
        ]
      },
      {
        key: 'legs',
        name: 'Leg Day',
        exercises: [
          { exerciseId: '0043', sets: 4, target: 8 },
          { exerciseId: '0085', sets: 3, target: 10 },
          { exerciseId: '0739', sets: 3, target: 12 },
          { exerciseId: '0585', sets: 3, target: 12 },
          { exerciseId: '0586', sets: 3, target: 12 },
          { exerciseId: '0605', sets: 4, target: 15 }
        ]
      }
    ]
  },
  {
    id: 'upper-lower',
    title: 'Upper / Lower (4-Day)',
    goal: 'muscle',
    level: 'intermediate',
    durationMins: 55,
    tags: ['Gym', '4 Days', 'Balanced'],
    description: 'Train every muscle group twice a week across two upper and two lower sessions.',
    schedule: 'Mon / Tue / Thu / Fri',
    days: [
      {
        key: 'upper-a',
        name: 'Upper A',
        exercises: [
          { exerciseId: '0025', sets: 3, target: 8 },
          { exerciseId: '2330', sets: 3, target: 10 },
          { exerciseId: '0047', sets: 2, target: 10 },
          { exerciseId: '1323', sets: 2, target: 10 },
          { exerciseId: '0334', sets: 2, target: 12 },
          { exerciseId: '0241', sets: 2, target: 12 },
          { exerciseId: '0031', sets: 2, target: 12 }
        ]
      },
      {
        key: 'lower-a',
        name: 'Lower A',
        exercises: [
          { exerciseId: '0043', sets: 3, target: 8 },
          { exerciseId: '0085', sets: 3, target: 8 },
          { exerciseId: '0739', sets: 2, target: 10 },
          { exerciseId: '0586', sets: 2, target: 12 },
          { exerciseId: '0605', sets: 3, target: 15 }
        ]
      },
      {
        key: 'upper-b',
        name: 'Upper B',
        exercises: [
          { exerciseId: '0047', sets: 3, target: 8 },
          { exerciseId: '0027', sets: 3, target: 8 },
          { exerciseId: '0426', sets: 2, target: 10 },
          { exerciseId: '2330', sets: 2, target: 10 },
          { exerciseId: '0334', sets: 2, target: 12 },
          { exerciseId: '0241', sets: 2, target: 12 },
          { exerciseId: '0313', sets: 2, target: 12 }
        ]
      },
      {
        key: 'lower-b',
        name: 'Lower B',
        exercises: [
          { exerciseId: '0739', sets: 3, target: 10 },
          { exerciseId: '0085', sets: 2, target: 10 },
          { exerciseId: '0585', sets: 2, target: 12 },
          { exerciseId: '0586', sets: 3, target: 12 },
          { exerciseId: '0605', sets: 3, target: 15 }
        ]
      }
    ]
  },
  {
    id: '5x5',
    title: '5×5 Linear Strength',
    goal: 'strength',
    level: 'beginner',
    durationMins: 50,
    tags: ['Barbell', 'Strength', 'Progressive'],
    description: 'Five sets of five on foundational barbell compounds. Simple, brutal, and effective.',
    schedule: 'Mon / Wed / Fri',
    days: [
      { key: '5x5-a', name: '5×5 A', exercises: [{ exerciseId: '0043', sets: 5, target: 5 }, { exerciseId: '0025', sets: 5, target: 5 }, { exerciseId: '0027', sets: 5, target: 5 }] },
      { key: '5x5-b', name: '5×5 B', exercises: [{ exerciseId: '0085', sets: 5, target: 5 }, { exerciseId: '0426', sets: 5, target: 5 }, { exerciseId: '2330', sets: 5, target: 5 }] },
      { key: '5x5-c', name: '5×5 C', exercises: [{ exerciseId: '0739', sets: 5, target: 5 }, { exerciseId: '0047', sets: 5, target: 5 }, { exerciseId: '1323', sets: 5, target: 5 }] }
    ]
  },
  {
    id: 'full-body',
    title: 'Full Body (3-Day)',
    goal: 'general',
    level: 'beginner',
    durationMins: 50,
    tags: ['Gym', '3 Days', 'Student Friendly'],
    description: 'Maximum results in 3 focused days per week — ideal during Chemistry exam prep.',
    schedule: 'Mon / Wed / Fri',
    days: [
      { key: 'fb-a', name: 'Full Body A', exercises: [{ exerciseId: '0043', sets: 3, target: 8 }, { exerciseId: '0025', sets: 3, target: 8 }, { exerciseId: '2330', sets: 3, target: 10 }, { exerciseId: '0586', sets: 3, target: 12 }, { exerciseId: '0334', sets: 2, target: 12 }, { exerciseId: '0031', sets: 2, target: 12 }] },
      { key: 'fb-b', name: 'Full Body B', exercises: [{ exerciseId: '0085', sets: 3, target: 8 }, { exerciseId: '0047', sets: 3, target: 10 }, { exerciseId: '1323', sets: 3, target: 10 }, { exerciseId: '0585', sets: 3, target: 12 }, { exerciseId: '0334', sets: 2, target: 12 }, { exerciseId: '0241', sets: 2, target: 12 }] },
      { key: 'fb-c', name: 'Full Body C', exercises: [{ exerciseId: '0739', sets: 3, target: 10 }, { exerciseId: '0025', sets: 2, target: 10 }, { exerciseId: '0027', sets: 3, target: 10 }, { exerciseId: '0426', sets: 2, target: 10 }, { exerciseId: '0586', sets: 3, target: 12 }, { exerciseId: '0605', sets: 3, target: 15 }] }
    ]
  },
  {
    id: 'dumbbells',
    title: 'Dumbbells Only',
    goal: 'muscle',
    level: 'beginner',
    durationMins: 40,
    tags: ['Dumbbells', 'Home / Hostel'],
    description: 'Two well-rounded dumbbell routines you can run anywhere with just one adjustable pair.',
    schedule: 'Mon / Wed / Fri',
    days: [
      { key: 'db-a', name: 'Dumbbells A', exercises: [{ exerciseId: '1760', sets: 3, target: 10 }, { exerciseId: '2982', sets: 3, target: 10 }, { exerciseId: '0293', sets: 3, target: 10 }, { exerciseId: '0426', sets: 3, target: 10 }, { exerciseId: '0294', sets: 2, target: 12 }] },
      { key: 'db-b', name: 'Dumbbells B', exercises: [{ exerciseId: '1459', sets: 3, target: 10 }, { exerciseId: '2960', sets: 3, target: 10 }, { exerciseId: '4742', sets: 3, target: 12 }, { exerciseId: '0293', sets: 3, target: 10 }, { exerciseId: '0334', sets: 3, target: 12 }, { exerciseId: '0313', sets: 2, target: 12 }] }
    ]
  },
  {
    id: 'bands',
    title: 'Resistance Bands',
    goal: 'general',
    level: 'beginner',
    durationMins: 35,
    tags: ['Bands', 'Travel', 'Joint Friendly'],
    description: 'Compact resistance band training for travel days or active recovery weeks.',
    schedule: 'Mon / Wed / Fri',
    days: [
      { key: 'band-a', name: 'Bands A', exercises: [{ exerciseId: '1004', sets: 3, target: 15 }, { exerciseId: '0915', sets: 3, target: 10 }, { exerciseId: '3896', sets: 3, target: 12 }, { exerciseId: '0997', sets: 3, target: 12 }, { exerciseId: '4063', sets: 2, target: 15 }] },
      { key: 'band-b', name: 'Bands B', exercises: [{ exerciseId: '4618', sets: 3, target: 12 }, { exerciseId: '0909', sets: 3, target: 10 }, { exerciseId: '0905', sets: 3, target: 12 }, { exerciseId: '1503', sets: 3, target: 15 }, { exerciseId: '4143', sets: 2, target: 15 }] }
    ]
  },
  {
    id: 'hotel',
    title: 'Travel / Hotel Room',
    goal: 'general',
    level: 'beginner',
    durationMins: 30,
    tags: ['Travel', 'No Equipment'],
    description: 'Zero-equipment maintenance session built for Northeast India trips and busy weeks.',
    schedule: '2× per week',
    days: [
      { key: 'hotel', name: 'Travel Session', exercises: [{ exerciseId: '0662', sets: 3, target: 12 }, { exerciseId: '1197', sets: 3, target: 20 }, { exerciseId: '3387', sets: 3, target: 10 }, { exerciseId: '0781', sets: 3, target: 10 }, { exerciseId: '2471', sets: 3, target: 15 }, { exerciseId: '0463', sets: 3, target: 45, timed: true }] }
    ]
  }
];
