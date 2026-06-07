const DEFAULT_WEIGHT_KG = 70;

const movementPool = [
  { name: 'Goblet Squat', muscle: 'Legs', equipment: 'Dumbbells', goals: ['Fat Loss', 'Muscle Gain', 'Strength'], beginner: true },
  { name: 'Back Squat', muscle: 'Legs', equipment: 'Barbell', goals: ['Muscle Gain', 'Strength'], beginner: false },
  { name: 'Front Squat', muscle: 'Legs', equipment: 'Barbell', goals: ['Muscle Gain', 'Strength'], beginner: false },
  { name: 'Leg Press', muscle: 'Legs', equipment: 'Machine', goals: ['Fat Loss', 'Muscle Gain', 'Strength'], beginner: true },
  { name: 'Leg Extension', muscle: 'Legs', equipment: 'Machine', goals: ['Muscle Gain', 'Endurance'], beginner: true },
  { name: 'Dumbbell Walking Lunge', muscle: 'Legs', equipment: 'Dumbbells', goals: ['Fat Loss', 'Endurance', 'Muscle Gain'], beginner: true },
  { name: 'Romanian Deadlift', muscle: 'Legs', equipment: 'Barbell', goals: ['Muscle Gain', 'Strength'], beginner: false },
  { name: 'Dumbbell Romanian Deadlift', muscle: 'Legs', equipment: 'Dumbbells', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Lying Leg Curl', muscle: 'Legs', equipment: 'Machine', goals: ['Muscle Gain', 'Endurance'], beginner: true },
  { name: 'Walking Lunges', muscle: 'Legs', equipment: 'Bodyweight', goals: ['Fat Loss', 'Endurance', 'Muscle Gain'], beginner: true },
  { name: 'Bench Press', muscle: 'Chest', equipment: 'Barbell', goals: ['Muscle Gain', 'Strength'], beginner: false },
  { name: 'Incline Bench Press', muscle: 'Chest', equipment: 'Barbell', goals: ['Muscle Gain', 'Strength'], beginner: false },
  { name: 'Push-up', muscle: 'Chest', equipment: 'Bodyweight', goals: ['Fat Loss', 'Endurance', 'Muscle Gain'], beginner: true },
  { name: 'Dumbbell Bench Press', muscle: 'Chest', equipment: 'Dumbbells', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Incline Dumbbell Press', muscle: 'Chest', equipment: 'Dumbbells', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Machine Chest Press', muscle: 'Chest', equipment: 'Machine', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Cable Fly', muscle: 'Chest', equipment: 'Cable', goals: ['Muscle Gain', 'Endurance'], beginner: true },
  { name: 'Lat Pulldown', muscle: 'Back', equipment: 'Machine', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'One-arm Dumbbell Row', muscle: 'Back', equipment: 'Dumbbells', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Seated Cable Row', muscle: 'Back', equipment: 'Cable', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Barbell Row', muscle: 'Back', equipment: 'Barbell', goals: ['Muscle Gain', 'Strength'], beginner: false },
  { name: 'Face Pull', muscle: 'Back', equipment: 'Cable', goals: ['Muscle Gain', 'Endurance'], beginner: true },
  { name: 'Machine Row', muscle: 'Back', equipment: 'Machine', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Dumbbell Shoulder Press', muscle: 'Shoulders', equipment: 'Dumbbells', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Barbell Shoulder Press', muscle: 'Shoulders', equipment: 'Barbell', goals: ['Muscle Gain', 'Strength'], beginner: false },
  { name: 'Lateral Raise', muscle: 'Shoulders', equipment: 'Dumbbells', goals: ['Muscle Gain'], beginner: true },
  { name: 'Cable Lateral Raise', muscle: 'Shoulders', equipment: 'Cable', goals: ['Muscle Gain'], beginner: true },
  { name: 'Machine Shoulder Press', muscle: 'Shoulders', equipment: 'Machine', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Rear Delt Fly Machine', muscle: 'Shoulders', equipment: 'Machine', goals: ['Muscle Gain', 'Endurance'], beginner: true },
  { name: 'Plank', muscle: 'Core', equipment: 'Bodyweight', goals: ['Fat Loss', 'Endurance', 'Strength'], beginner: true },
  { name: 'Dead Bug', muscle: 'Core', equipment: 'Bodyweight', goals: ['Endurance', 'Fat Loss'], beginner: true },
  { name: 'Cable Crunch', muscle: 'Core', equipment: 'Cable', goals: ['Muscle Gain', 'Strength'], beginner: true },
  { name: 'Machine Crunch', muscle: 'Core', equipment: 'Machine', goals: ['Muscle Gain', 'Endurance'], beginner: true },
  { name: 'Dumbbell Side Bend', muscle: 'Core', equipment: 'Dumbbells', goals: ['Strength', 'Muscle Gain'], beginner: true },
  { name: 'Bike Intervals', muscle: 'Full Body', equipment: 'Machine', goals: ['Fat Loss', 'Endurance'], beginner: true, timed: true },
  { name: 'Row Erg Intervals', muscle: 'Full Body', equipment: 'Machine', goals: ['Fat Loss', 'Endurance'], beginner: false, timed: true },
  { name: 'Treadmill Incline Walk', muscle: 'Full Body', equipment: 'Machine', goals: ['Fat Loss', 'Endurance'], beginner: true, timed: true },
  { name: 'Kettlebell Swings', muscle: 'Full Body', equipment: 'Kettlebell', goals: ['Fat Loss', 'Conditioning'], beginner: false },
  { name: 'Mountain Climbers', muscle: 'Core', equipment: 'Bodyweight', goals: ['Fat Loss', 'Conditioning'], beginner: true, timed: true },
  { name: 'Farmer Carry', muscle: 'Full Body', equipment: 'Dumbbells', goals: ['Strength', 'Conditioning'], beginner: true, timed: true },
  { name: 'Dumbbell Curl', muscle: 'Arms', equipment: 'Dumbbells', goals: ['Muscle Gain'], beginner: true },
  { name: 'Barbell Curl', muscle: 'Arms', equipment: 'Barbell', goals: ['Muscle Gain'], beginner: true },
  { name: 'Machine Preacher Curl', muscle: 'Arms', equipment: 'Machine', goals: ['Muscle Gain'], beginner: true },
  { name: 'Cable Triceps Pushdown', muscle: 'Arms', equipment: 'Cable', goals: ['Muscle Gain'], beginner: true },
  { name: 'Skull Crusher', muscle: 'Arms', equipment: 'Barbell', goals: ['Muscle Gain'], beginner: false },
  { name: 'Overhead Dumbbell Triceps Extension', muscle: 'Arms', equipment: 'Dumbbells', goals: ['Muscle Gain'], beginner: true },
];

const templates = {
  'Fat Loss': {
    description: 'A conditioning session that alternates strength movements with heart-rate work.',
    met: 8.0,
    defaultTime: 30,
    defaultLevel: 'Beginner',
  },
  'Muscle Gain': {
    description: 'A hypertrophy session built around balanced push, pull, legs, and accessories.',
    met: 6.0,
    defaultTime: 45,
    defaultLevel: 'Intermediate',
  },
  Endurance: {
    description: 'A lower-impact aerobic session with repeatable intervals and core stability.',
    met: 7.0,
    defaultTime: 40,
    defaultLevel: 'Beginner',
  },
  Strength: {
    description: 'A heavier session prioritizing compound lifts, longer rest, and lower reps.',
    met: 5.5,
    defaultTime: 60,
    defaultLevel: 'Advanced',
  },
};

function estimateCalories(durationMinutes, met = 6.0, weightKg = DEFAULT_WEIGHT_KG) {
  const kcalPerMin = (met * 3.5 * weightKg) / 200;
  return Math.round(kcalPerMin * durationMinutes);
}

function getPrescription(goal, level) {
  if (goal === 'Strength') return { sets: level === 'Beginner' ? 3 : 5, reps: level === 'Advanced' ? 4 : 5, secondsPerSet: 75 };
  if (goal === 'Muscle Gain') return { sets: level === 'Beginner' ? 3 : 4, reps: level === 'Advanced' ? 8 : 10, secondsPerSet: 55 };
  if (goal === 'Endurance') return { sets: 3, reps: level === 'Beginner' ? 12 : 16, secondsPerSet: 45 };
  return { sets: 3, reps: level === 'Advanced' ? 15 : 12, secondsPerSet: 40 };
}

function normalizeFavorites(favoriteExercises = '') {
  return favoriteExercises
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function chooseExercises(goal, level, time, equipment = 'Any', favoriteExercises = '') {
  const maxExercises = time <= 25 ? 4 : time <= 45 ? 5 : 7;
  const beginnerOnly = level === 'Beginner';
  const equipmentList = Array.isArray(equipment) ? equipment : [equipment];
  const preferredEquipment = equipmentList.includes('Any') ? null : equipmentList;
  const favorites = normalizeFavorites(favoriteExercises);

  const matches = movementPool.filter((exercise) => {
    const goalMatch = exercise.goals.includes(goal) || exercise.goals.includes('Conditioning');
    const levelMatch = !beginnerOnly || exercise.beginner;
    const equipmentMatch = !preferredEquipment || preferredEquipment.includes(exercise.equipment);
    return goalMatch && levelMatch && equipmentMatch;
  });

  const usedEquipmentFallback = preferredEquipment && matches.length === 0;
  const safeMatches = matches.length ? matches : movementPool.filter((exercise) => {
    const goalMatch = exercise.goals.includes(goal) || exercise.goals.includes('Conditioning');
    const levelMatch = !beginnerOnly || exercise.beginner;
    return goalMatch && levelMatch;
  });

  const ordered = [...safeMatches].sort((a, b) => {
    const aFavorite = favorites.some((favorite) => a.name.toLowerCase().includes(favorite));
    const bFavorite = favorites.some((favorite) => b.name.toLowerCase().includes(favorite));
    if (aFavorite !== bFavorite) return aFavorite ? -1 : 1;
    if (a.muscle === b.muscle) return a.name.localeCompare(b.name);
    return a.muscle.localeCompare(b.muscle);
  });

  const selected = [];
  const usedMuscles = new Set();

  ordered.forEach((exercise) => {
    if (selected.length >= maxExercises) return;
    if (!usedMuscles.has(exercise.muscle) || selected.length < 3) {
      selected.push(exercise);
      usedMuscles.add(exercise.muscle);
    }
  });

  ordered.forEach((exercise) => {
    if (selected.length < maxExercises && !selected.includes(exercise)) {
      selected.push(exercise);
    }
  });

  return { selected, usedEquipmentFallback };
}

function generateWorkout({ goal = 'Fat Loss', time = 30, level = 'Beginner', weightKg = DEFAULT_WEIGHT_KG, equipment = 'Any', favoriteExercises = '', dayIndex = null }) {
  const selectedGoal = templates[goal] ? goal : 'Fat Loss';
  const tmpl = templates[selectedGoal];
  const totalTime = Number(time) || tmpl.defaultTime;
  const prescription = getPrescription(selectedGoal, level);
  const { selected: exerciseSeed, usedEquipmentFallback } = chooseExercises(selectedGoal, level, totalTime, equipment, favoriteExercises);
  const rotatedSeed = dayIndex === null
    ? exerciseSeed
    : [...exerciseSeed.slice(dayIndex), ...exerciseSeed.slice(0, dayIndex)];
  const exercises = rotatedSeed.map((exercise) => {
    if (exercise.timed) {
      return {
        ...exercise,
        sets: prescription.sets,
        reps: null,
        estimatedSeconds: Math.max(45, Math.round(totalTime * 60 / 6)),
      };
    }

    return {
      ...exercise,
      sets: prescription.sets,
      reps: prescription.reps,
      estimatedSeconds: prescription.sets * prescription.secondsPerSet,
    };
  });

  const calories = estimateCalories(totalTime, tmpl.met, weightKg);
  const equipmentLabel = Array.isArray(equipment) ? equipment.join(', ') : equipment;
  const title = dayIndex === null
    ? `${selectedGoal} ${level} Session`
    : `Day ${dayIndex + 1} - ${selectedGoal} ${level}`;
  const fallbackNote = usedEquipmentFallback
    ? ' No exact matches were available for the selected equipment, so the coach widened the exercise pool.'
    : '';
  const notes = `${tmpl.description} Equipment focus: ${equipmentLabel}.${fallbackNote} Rest 60-120 seconds for heavy lifts and 30-45 seconds for conditioning work.`;

  return {
    title,
    durationMinutes: totalTime,
    exercises,
    caloriesEstimate: calories,
    notes,
  };
}

function buildRoutine({ goal = 'Muscle Gain', days = 3, time = 45, level = 'Intermediate', weightKg = DEFAULT_WEIGHT_KG, equipment = 'Any', favoriteExercises = '' }) {
  const dayCount = Math.min(Math.max(Number(days) || 3, 2), 6);
  const splitNames = {
    2: ['Upper focus', 'Lower focus'],
    3: ['Push', 'Pull', 'Legs'],
    4: ['Upper strength', 'Lower strength', 'Upper volume', 'Lower volume'],
    5: ['Push', 'Pull', 'Legs', 'Upper accessories', 'Conditioning'],
    6: ['Push strength', 'Pull strength', 'Legs strength', 'Push volume', 'Pull volume', 'Legs volume'],
  };

  return Array.from({ length: dayCount }, (_, index) => {
    const workout = generateWorkout({
      goal,
      time,
      level,
      weightKg,
      equipment,
      favoriteExercises,
      dayIndex: index,
    });

    return {
      ...workout,
      title: `${workout.title} (${splitNames[dayCount][index]})`,
    };
  });
}

export { templates, movementPool, generateWorkout, buildRoutine, estimateCalories };
