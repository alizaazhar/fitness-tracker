import { uid, daysAgo } from '../utils/helpers';

export const CATEGORIES = ['Strength', 'Cardio', 'HIIT', 'Mobility', 'Sports'];
export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export const FOOD_LIBRARY = [
  { food: 'Oats', unit: '100 g', calories: 389, protein: 17, carbs: 66, fat: 7 },
  { food: 'Banana', unit: '1 medium', calories: 105, protein: 1, carbs: 27, fat: 0 },
  { food: 'Chicken breast', unit: '100 g', calories: 165, protein: 31, carbs: 0, fat: 4 },
  { food: 'Brown rice', unit: '1 cup', calories: 216, protein: 5, carbs: 45, fat: 2 },
  { food: 'Eggs', unit: '2 large', calories: 143, protein: 13, carbs: 1, fat: 10 },
  { food: 'Greek yogurt', unit: '170 g', calories: 100, protein: 17, carbs: 6, fat: 0 },
  { food: 'Salmon', unit: '100 g', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { food: 'Almonds', unit: '28 g', calories: 164, protein: 6, carbs: 6, fat: 14 },
  { food: 'Whey shake', unit: '1 scoop', calories: 120, protein: 24, carbs: 3, fat: 1 },
  { food: 'Daal', unit: '1 cup', calories: 230, protein: 18, carbs: 40, fat: 1 },
  { food: 'Roti', unit: '1 piece', calories: 120, protein: 3, carbs: 18, fat: 4 },
  { food: 'Apple', unit: '1 medium', calories: 95, protein: 0, carbs: 25, fat: 0 },
];

export const COMMUNITY = [
  { id: 'c1', name: 'Ayesha Khan', username: 'ayesha.lifts', focus: 'Strength', followers: 1240, bio: 'Powerlifting & macro coaching.' },
  { id: 'c2', name: 'Bilal Ahmed', username: 'bilalruns', focus: 'Cardio', followers: 860, bio: 'Marathoner. Sub-3 chaser.' },
  { id: 'c3', name: 'Sara Malik', username: 'sara.moves', focus: 'Mobility', followers: 530, bio: 'Yoga + mobility every morning.' },
  { id: 'c4', name: 'Hamza Raza', username: 'hamza_hiit', focus: 'HIIT', followers: 2100, bio: '20-minute workouts that hurt.' },
  { id: 'c5', name: 'Zara Sheikh', username: 'zarafit', focus: 'Strength', followers: 980, bio: 'Hypertrophy & meal prep.' },
  { id: 'c6', name: 'Omar Farooq', username: 'omar.cycles', focus: 'Cardio', followers: 410, bio: 'Weekend century rides.' },
];

const TEMPLATES = [
  { name: 'Push Day', category: 'Strength', tags: ['chest', 'shoulders'], exercises: [['Bench Press', 4, 8, 60], ['Overhead Press', 3, 10, 35], ['Tricep Dips', 3, 12, 0]] },
  { name: 'Pull Day', category: 'Strength', tags: ['back', 'biceps'], exercises: [['Deadlift', 4, 5, 100], ['Pull-ups', 4, 8, 0], ['Barbell Row', 3, 10, 55]] },
  { name: 'Leg Day', category: 'Strength', tags: ['legs'], exercises: [['Back Squat', 5, 5, 80], ['Lunges', 3, 12, 20], ['Leg Press', 3, 12, 140]] },
  { name: 'Morning Run', category: 'Cardio', tags: ['running', 'outdoor'], exercises: [['5K Run', 1, 1, 0]] },
  { name: 'HIIT Circuit', category: 'HIIT', tags: ['fat-burn'], exercises: [['Burpees', 4, 15, 0], ['Kettlebell Swings', 4, 20, 16]] },
  { name: 'Mobility Flow', category: 'Mobility', tags: ['recovery'], exercises: [['Hip Openers', 2, 10, 0], ['Thoracic Rotations', 2, 10, 0]] },
];

export function seedData() {
  const workouts = [];
  for (let d = 27; d >= 0; d -= 1) {
    if (d % 7 === 3 || d % 7 === 6) continue; // rest days
    const t = TEMPLATES[(27 - d) % TEMPLATES.length];
    const growth = 1 + (27 - d) * 0.006;
    workouts.push({
      id: uid(),
      name: t.name,
      category: t.category,
      tags: t.tags,
      date: daysAgo(d),
      duration: 35 + ((d * 7) % 30),
      completed: d !== 0,
      notes: '',
      exercises: t.exercises.map(([name, sets, reps, weight]) => ({
        name, sets, reps, weight: Math.round(weight * growth * 2) / 2, notes: '',
      })),
    });
  }

  const meals = [];
  for (let d = 13; d >= 0; d -= 1) {
    const date = daysAgo(d);
    const pick = (i) => FOOD_LIBRARY[(d + i) % FOOD_LIBRARY.length];
    const item = (f, qty = 1) => ({ food: f.food, qty, unit: f.unit, calories: f.calories * qty, protein: f.protein * qty, carbs: f.carbs * qty, fat: f.fat * qty });
    meals.push({ id: uid(), date, mealType: 'Breakfast', items: [item(FOOD_LIBRARY[0], 0.8), item(FOOD_LIBRARY[1])] });
    meals.push({ id: uid(), date, mealType: 'Lunch', items: [item(FOOD_LIBRARY[2], 1.5), item(FOOD_LIBRARY[3])] });
    meals.push({ id: uid(), date, mealType: 'Dinner', items: [item(pick(4)), item(FOOD_LIBRARY[10], 2)] });
    if (d % 2 === 0) meals.push({ id: uid(), date, mealType: 'Snacks', items: [item(FOOD_LIBRARY[8])] });
  }

  const progress = [];
  for (let w = 8; w >= 0; w -= 1) {
    progress.push({
      id: uid(),
      date: daysAgo(w * 7),
      weight: +(82 - (8 - w) * 0.45).toFixed(1),
      bodyFat: +(22 - (8 - w) * 0.3).toFixed(1),
      chest: 102, waist: +(90 - (8 - w) * 0.5).toFixed(1), arms: +(35 + (8 - w) * 0.1).toFixed(1),
      runTime5k: 31 - (8 - w) * 0.35,
      benchMax: 70 + (8 - w) * 1.25,
    });
  }

  const now = Date.now();
  const notifications = [
    { id: uid(), type: 'workout', text: 'Great job! You completed "Pull Day".', date: new Date(now - 3600e3).toISOString(), read: false },
    { id: uid(), type: 'goal', text: 'Goal reached: 12 workouts this month 🎯', date: new Date(now - 5 * 3600e3).toISOString(), read: false },
    { id: uid(), type: 'follower', text: 'Ayesha Khan started following you.', date: new Date(now - 26 * 3600e3).toISOString(), read: false },
    { id: uid(), type: 'forum', text: 'Hamza Raza replied to your post "Best HIIT finisher?"', date: new Date(now - 50 * 3600e3).toISOString(), read: true },
  ];

  const reminders = [
    { id: uid(), title: 'Evening workout', type: 'Workout', time: '18:30', days: ['Mon', 'Wed', 'Fri'], enabled: true },
    { id: uid(), title: 'Lunch', type: 'Meal', time: '13:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], enabled: true },
    { id: uid(), title: 'Weekly weigh-in', type: 'Goal', time: '08:00', days: ['Sun'], enabled: true },
  ];

  const goals = { calories: 2300, protein: 150, carbs: 250, fat: 70, workoutsPerWeek: 5, targetWeight: 76 };

  return { workouts, meals, progress, notifications, reminders, goals, tickets: [], following: ['c1'] };
}

export const DEFAULT_GOALS = { calories: 2300, protein: 150, carbs: 250, fat: 70, workoutsPerWeek: 5, targetWeight: 76 };

export const DEFAULT_SETTINGS = {
  theme: 'dark',
  units: 'metric',
  notifications: { workout: true, goal: true, follower: true, forum: true, reminders: true, email: false },
  privacy: { publicProfile: true, shareProgress: false, analytics: true },
};
