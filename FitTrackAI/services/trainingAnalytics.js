const muscleGroups = [
  {
    key: 'chest',
    label: 'Chest',
    keywords: ['bench', 'press', 'push-up', 'chest', 'fly'],
  },
  {
    key: 'back',
    label: 'Back',
    keywords: ['row', 'pulldown', 'pull-up', 'lat', 'face pull'],
  },
  {
    key: 'legs',
    label: 'Legs',
    keywords: ['squat', 'lunge', 'leg press', 'extension', 'glute', 'calf', 'deadlift', 'rdl', 'leg curl', 'hamstring'],
  },
  {
    key: 'shoulders',
    label: 'Shoulders',
    keywords: ['shoulder', 'lateral raise', 'rear delt', 'overhead'],
  },
  {
    key: 'arms',
    label: 'Arms',
    keywords: ['curl', 'triceps', 'skull crusher', 'pushdown', 'extension'],
  },
  {
    key: 'core',
    label: 'Core',
    keywords: ['plank', 'crunch', 'dead bug', 'core', 'side bend', 'mountain climber'],
  },
  {
    key: 'cardio',
    label: 'Cardio',
    keywords: ['bike', 'row erg', 'treadmill', 'interval', 'conditioning', 'carry'],
  },
];

const normalize = (value = '') => value.toLowerCase();

const RECOVERY_BASE_HOURS = {
  chest: 48,
  back: 48,
  legs: 72,
  shoulders: 36,
  arms: 24,
  core: 24,
  cardio: 18,
};

export const flattenWorkouts = (plans = []) => {
  return plans.flatMap((plan) => (plan.workouts || []).map((workout) => ({
    ...workout,
    planTitle: plan.title,
  })));
};

const getWorkoutSearchText = (workout = {}) => {
  const exerciseNames = (workout.exercises || [])
    .map((exercise) => exercise.name)
    .join(' ');
  return normalize(`${workout.title || ''} ${workout.notes || ''} ${exerciseNames}`);
};

export const getWorkoutMuscleGroups = (workout = {}) => {
  const searchable = getWorkoutSearchText(workout);
  return muscleGroups.filter((group) => (
    group.keywords.some((keyword) => searchable.includes(keyword))
  ));
};

export const getMuscleCoverage = (workouts = []) => {
  const coverage = muscleGroups.map((group) => ({
    ...group,
    count: 0,
    lastDate: null,
  }));

  workouts.forEach((workout) => {
    const exerciseNames = (workout.exercises || [])
      .map((exercise) => exercise.name)
      .join(' ');
    const searchable = normalize(`${workout.title} ${workout.notes || ''} ${exerciseNames}`);

    coverage.forEach((group) => {
      const trained = group.keywords.some((keyword) => searchable.includes(keyword));
      if (!trained) return;

      group.count += 1;
      const workoutDate = workout.date ? new Date(workout.date) : null;
      if (workoutDate && (!group.lastDate || workoutDate > group.lastDate)) {
        group.lastDate = workoutDate;
      }
    });
  });

  return coverage;
};

export const getAthleteLevel = (workouts = []) => {
  const totalMinutes = workouts.reduce((sum, workout) => sum + (Number(workout.durationMinutes) || 0), 0);
  const xp = workouts.length * 80 + totalMinutes * 3;
  const level = Math.max(1, Math.floor(xp / 500) + 1);
  const currentLevelXp = (level - 1) * 500;
  const nextLevelXp = level * 500;
  const progress = Math.min(100, Math.round(((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100));

  return { xp, level, progress, nextLevelXp };
};

export const getSessionLevel = (sessions = []) => {
  const totalMinutes = sessions.reduce((sum, session) => sum + (Number(session.durationMinutes) || 0), 0);
  const totalSets = sessions.reduce((sum, session) => (
    sum + (session.loggedSets || []).filter((set) => set.completed !== false).length
  ), 0);
  const xp = sessions.length * 120 + totalMinutes * 4 + totalSets * 12;
  const level = Math.max(1, Math.floor(xp / 700) + 1);
  const currentLevelXp = (level - 1) * 700;
  const nextLevelXp = level * 700;
  const progress = Math.min(100, Math.round(((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100));

  return { xp, level, progress, nextLevelXp };
};

export const getSessionCoverage = (sessions = []) => {
  const coverage = muscleGroups.map((group) => ({
    ...group,
    count: 0,
    lastDate: null,
  }));

  sessions.forEach((session) => {
    const exerciseNames = (session.loggedSets || [])
      .filter((set) => set.completed !== false)
      .map((set) => set.exerciseName)
      .join(' ');
    const searchable = normalize(`${session.title} ${session.notes || ''} ${exerciseNames}`);

    coverage.forEach((group) => {
      const trained = group.keywords.some((keyword) => searchable.includes(keyword));
      if (!trained) return;

      group.count += 1;
      const sessionDate = session.completedAt ? new Date(session.completedAt) : null;
      if (sessionDate && (!group.lastDate || sessionDate > group.lastDate)) {
        group.lastDate = sessionDate;
      }
    });
  });

  return coverage;
};

const estimateRecoveryHours = (group) => {
  const baseHours = RECOVERY_BASE_HOURS[group.key] || 24;
  const frequencyBoost = Math.min(12, Math.max(0, (group.count || 0) - 1) * 4);
  return baseHours + frequencyBoost;
};

export const getRecoveryReadiness = (coverage = []) => {
  return coverage.map((group) => {
    const recoveryHours = estimateRecoveryHours(group);
    const lastDate = group.lastDate || null;
    const readyAt = lastDate ? new Date(lastDate.getTime() + recoveryHours * 60 * 60 * 1000) : null;
    const remainingHours = readyAt ? Math.max(0, Math.ceil((readyAt.getTime() - Date.now()) / (1000 * 60 * 60))) : 0;

    let status = 'Fresh';
    if (!lastDate) {
      status = 'Fresh';
    } else if (remainingHours === 0) {
      status = 'Ready now';
    } else if (remainingHours <= 12) {
      status = `${remainingHours}h left`;
    } else {
      status = `${Math.ceil(remainingHours / 24)}d left`;
    }

    return {
      ...group,
      recoveryHours,
      readyAt,
      remainingHours,
      status,
    };
  });
};

export const getWorkoutReadiness = (workout = {}, recovery = []) => {
  const targetGroups = getWorkoutMuscleGroups(workout);
  const recoveryByKey = recovery.reduce((acc, group) => {
    acc[group.key] = group;
    return acc;
  }, {});

  if (!targetGroups.length) {
    return {
      targetGroups,
      score: 80,
      status: 'Ready',
      blockedBy: [],
    };
  }

  const blockedBy = targetGroups
    .map((group) => recoveryByKey[group.key])
    .filter((group) => group?.remainingHours > 0);
  const maxRemaining = blockedBy.reduce((max, group) => Math.max(max, group.remainingHours), 0);
  const readyCount = targetGroups.length - blockedBy.length;
  const score = Math.max(0, Math.round((readyCount / targetGroups.length) * 100) - Math.min(30, maxRemaining));

  let status = 'Ready';
  if (blockedBy.length === 0) {
    status = 'Ready';
  } else if (maxRemaining <= 12) {
    status = `${maxRemaining}h recovery`;
  } else {
    status = `${Math.ceil(maxRemaining / 24)}d recovery`;
  }

  return {
    targetGroups,
    score,
    status,
    blockedBy,
  };
};

export const rankWorkoutsByReadiness = (workouts = [], recovery = []) => {
  return workouts
    .map((workout) => ({
      ...workout,
      readiness: getWorkoutReadiness(workout, recovery),
    }))
    .sort((a, b) => {
      if (b.readiness.score !== a.readiness.score) return b.readiness.score - a.readiness.score;
      return new Date(a.date || 0) - new Date(b.date || 0);
    });
};

export const getTrainingStreak = (sessions = []) => {
  const uniqueDays = Array.from(new Set(
    sessions
      .map((session) => session.completedAt || session.date)
      .filter(Boolean)
      .map((date) => new Date(date).toISOString().split('T')[0])
  )).sort((a, b) => new Date(b) - new Date(a));

  if (!uniqueDays.length) return 0;

  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  const latest = new Date(uniqueDays[0]);
  latest.setHours(0, 0, 0, 0);
  const diffFromToday = Math.round((cursor - latest) / (1000 * 60 * 60 * 24));
  if (diffFromToday > 1) return 0;
  if (diffFromToday === 1) cursor.setDate(cursor.getDate() - 1);

  const daySet = new Set(uniqueDays);
  while (daySet.has(cursor.toISOString().split('T')[0])) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};

export const getSessionAchievements = (sessions = [], coverage = []) => {
  const totalMinutes = sessions.reduce((sum, session) => sum + (Number(session.durationMinutes) || 0), 0);
  const totalSets = sessions.reduce((sum, session) => sum + (session.loggedSets || []).length, 0);
  const totalVolume = sessions.reduce((sum, session) => (
    sum + (session.loggedSets || []).reduce((setSum, set) => (
      setSum + ((Number(set.reps) || 0) * (Number(set.weightKg) || 0))
    ), 0)
  ), 0);
  const trainedGroups = coverage.filter((group) => group.count > 0).length;
  const streak = getTrainingStreak(sessions);

  return [
    {
      title: 'First Logged Workout',
      description: 'Complete your first tracked session.',
      unlocked: sessions.length >= 1,
      progress: Math.min(100, sessions.length * 100),
    },
    {
      title: 'Three Day Streak',
      description: 'Train on 3 days in a row.',
      unlocked: streak >= 3,
      progress: Math.min(100, Math.round((streak / 3) * 100)),
    },
    {
      title: 'Full Body Week',
      description: 'Hit every tracked body region.',
      unlocked: trainedGroups === coverage.length && coverage.length > 0,
      progress: coverage.length ? Math.min(100, Math.round((trainedGroups / coverage.length) * 100)) : 0,
    },
    {
      title: 'Volume Milestone',
      description: 'Move 10,000 kg total volume.',
      unlocked: totalVolume >= 10000,
      progress: Math.min(100, Math.round((totalVolume / 10000) * 100)),
    },
    {
      title: 'Set Collector',
      description: 'Complete 100 logged sets.',
      unlocked: totalSets >= 100,
      progress: Math.min(100, Math.round((totalSets / 100) * 100)),
    },
    {
      title: 'Endurance Base',
      description: 'Complete 300 training minutes.',
      unlocked: totalMinutes >= 300,
      progress: Math.min(100, Math.round((totalMinutes / 300) * 100)),
    },
  ];
};

export const getAchievements = (workouts = [], coverage = []) => {
  const totalMinutes = workouts.reduce((sum, workout) => sum + (Number(workout.durationMinutes) || 0), 0);
  const trainedGroups = coverage.filter((group) => group.count > 0).length;

  return [
    {
      title: 'First Session',
      description: 'Create your first workout.',
      unlocked: workouts.length >= 1,
      progress: Math.min(100, workouts.length * 100),
    },
    {
      title: 'Program Builder',
      description: 'Log 5 workouts.',
      unlocked: workouts.length >= 5,
      progress: Math.min(100, Math.round((workouts.length / 5) * 100)),
    },
    {
      title: 'Balanced Athlete',
      description: 'Train 5 body regions.',
      unlocked: trainedGroups >= 5,
      progress: Math.min(100, Math.round((trainedGroups / 5) * 100)),
    },
    {
      title: 'Volume Week',
      description: 'Plan at least 180 minutes.',
      unlocked: totalMinutes >= 180,
      progress: Math.min(100, Math.round((totalMinutes / 180) * 100)),
    },
    {
      title: 'Full Coverage',
      description: 'Hit every tracked body region.',
      unlocked: trainedGroups === coverage.length && coverage.length > 0,
      progress: coverage.length ? Math.min(100, Math.round((trainedGroups / coverage.length) * 100)) : 0,
    },
  ];
};

export const getFreshnessLabel = (lastDate) => {
  if (!lastDate) return 'Not trained';

  const diffMs = Date.now() - lastDate.getTime();
  const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays} days ago`;
};
