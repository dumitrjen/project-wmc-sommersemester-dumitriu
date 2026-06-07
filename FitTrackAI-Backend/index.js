import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { PrismaClient, Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';

const app = express();
let prisma;

async function initPrisma() {
  try {
    let adapterInstance;

    try {
      const mod = await import('@prisma/adapter-node');
      adapterInstance =
        mod.nodeAdapter?.() ||
        mod.default?.nodeAdapter?.() ||
        (typeof mod.default === 'function' ? mod.default() : undefined);

      if (adapterInstance) {
        console.log('Using @prisma/adapter-node to initialize Prisma client.');
      }
    } catch {
      console.log('No Prisma adapter found, trying default Prisma client init.');
    }

    const clientOptions = {
      log: ['query', 'info', 'warn', 'error'],
    };

    if (adapterInstance) {
      clientOptions.adapter = adapterInstance;
    }

    prisma = new PrismaClient(clientOptions);
    console.log('✅ Prisma initialized successfully');
  } catch (err) {
    console.error('❌ PrismaClient failed to initialize:');
    console.error(err?.message || err);
    process.exit(1);
  }
}

await initPrisma();

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-dev-only';

if (!process.env.JWT_SECRET) {
  console.warn('⚠️ JWT_SECRET not found in .env - using fallback key (dev only)');
}

const googleClient = new OAuth2Client();
const WGER_API_BASE_URL = 'https://wger.de/api/v2';

const fallbackExercises = [
  { id: 'fallback-bench-press', name: 'Bench Press', category: 'Strength', muscle: 'Chest', equipment: 'Barbell', difficulty: 'Intermediate' },
  { id: 'fallback-incline-bench-press', name: 'Incline Bench Press', category: 'Strength', muscle: 'Chest', equipment: 'Barbell', difficulty: 'Intermediate' },
  { id: 'fallback-db-bench', name: 'Dumbbell Bench Press', category: 'Strength', muscle: 'Chest', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-db-fly', name: 'Dumbbell Fly', category: 'Accessory', muscle: 'Chest', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-chest-press', name: 'Machine Chest Press', category: 'Strength', muscle: 'Chest', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-cable-fly', name: 'Cable Fly', category: 'Accessory', muscle: 'Chest', equipment: 'Cable', difficulty: 'Beginner' },
  { id: 'fallback-pushup', name: 'Push-up', category: 'Bodyweight', muscle: 'Chest', equipment: 'Bodyweight', difficulty: 'Beginner' },
  { id: 'fallback-pullup', name: 'Pull-up', category: 'Bodyweight', muscle: 'Back', equipment: 'Bodyweight', difficulty: 'Advanced' },
  { id: 'fallback-barbell-row', name: 'Barbell Row', category: 'Strength', muscle: 'Back', equipment: 'Barbell', difficulty: 'Intermediate' },
  { id: 'fallback-db-row', name: 'One-arm Dumbbell Row', category: 'Strength', muscle: 'Back', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-lat-pulldown', name: 'Lat Pulldown', category: 'Strength', muscle: 'Back', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-seated-row', name: 'Seated Cable Row', category: 'Strength', muscle: 'Back', equipment: 'Cable', difficulty: 'Beginner' },
  { id: 'fallback-face-pull', name: 'Face Pull', category: 'Accessory', muscle: 'Back', equipment: 'Cable', difficulty: 'Beginner' },
  { id: 'fallback-back-squat', name: 'Back Squat', category: 'Strength', muscle: 'Legs', equipment: 'Barbell', difficulty: 'Intermediate' },
  { id: 'fallback-front-squat', name: 'Front Squat', category: 'Strength', muscle: 'Legs', equipment: 'Barbell', difficulty: 'Advanced' },
  { id: 'fallback-goblet-squat', name: 'Goblet Squat', category: 'Strength', muscle: 'Legs', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-db-lunge', name: 'Dumbbell Walking Lunge', category: 'Strength', muscle: 'Legs', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-leg-press', name: 'Leg Press', category: 'Strength', muscle: 'Legs', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-leg-extension', name: 'Leg Extension', category: 'Accessory', muscle: 'Legs', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-cable-kickback', name: 'Cable Glute Kickback', category: 'Accessory', muscle: 'Legs', equipment: 'Cable', difficulty: 'Beginner' },
  { id: 'fallback-walking-lunge', name: 'Walking Lunge', category: 'Bodyweight', muscle: 'Legs', equipment: 'Bodyweight', difficulty: 'Beginner' },
  { id: 'fallback-rdl', name: 'Romanian Deadlift', category: 'Strength', muscle: 'Legs', equipment: 'Barbell', difficulty: 'Advanced' },
  { id: 'fallback-db-rdl', name: 'Dumbbell Romanian Deadlift', category: 'Strength', muscle: 'Legs', equipment: 'Dumbbells', difficulty: 'Intermediate' },
  { id: 'fallback-leg-curl', name: 'Lying Leg Curl', category: 'Accessory', muscle: 'Legs', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-shoulder-press', name: 'Barbell Shoulder Press', category: 'Strength', muscle: 'Shoulders', equipment: 'Barbell', difficulty: 'Intermediate' },
  { id: 'fallback-db-shoulder-press', name: 'Dumbbell Shoulder Press', category: 'Strength', muscle: 'Shoulders', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-lateral-raise', name: 'Dumbbell Lateral Raise', category: 'Accessory', muscle: 'Shoulders', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-machine-shoulder-press', name: 'Machine Shoulder Press', category: 'Strength', muscle: 'Shoulders', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-cable-lateral-raise', name: 'Cable Lateral Raise', category: 'Accessory', muscle: 'Shoulders', equipment: 'Cable', difficulty: 'Beginner' },
  { id: 'fallback-db-curl', name: 'Dumbbell Curl', category: 'Accessory', muscle: 'Arms', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-barbell-curl', name: 'Barbell Curl', category: 'Accessory', muscle: 'Arms', equipment: 'Barbell', difficulty: 'Beginner' },
  { id: 'fallback-preacher-curl', name: 'Machine Preacher Curl', category: 'Accessory', muscle: 'Arms', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-triceps-pushdown', name: 'Cable Triceps Pushdown', category: 'Accessory', muscle: 'Arms', equipment: 'Cable', difficulty: 'Beginner' },
  { id: 'fallback-skull-crusher', name: 'Skull Crusher', category: 'Accessory', muscle: 'Arms', equipment: 'Barbell', difficulty: 'Intermediate' },
  { id: 'fallback-plank', name: 'Plank', category: 'Core', muscle: 'Core', equipment: 'Bodyweight', difficulty: 'Beginner' },
  { id: 'fallback-dead-bug', name: 'Dead Bug', category: 'Core', muscle: 'Core', equipment: 'Bodyweight', difficulty: 'Beginner' },
  { id: 'fallback-cable-crunch', name: 'Cable Crunch', category: 'Core', muscle: 'Core', equipment: 'Cable', difficulty: 'Beginner' },
  { id: 'fallback-machine-crunch', name: 'Machine Crunch', category: 'Core', muscle: 'Core', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-db-side-bend', name: 'Dumbbell Side Bend', category: 'Core', muscle: 'Core', equipment: 'Dumbbells', difficulty: 'Beginner' },
  { id: 'fallback-bike', name: 'Bike Intervals', category: 'Cardio', muscle: 'Full Body', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-row-erg', name: 'Row Erg Intervals', category: 'Cardio', muscle: 'Full Body', equipment: 'Machine', difficulty: 'Intermediate' },
  { id: 'fallback-treadmill', name: 'Treadmill Incline Walk', category: 'Cardio', muscle: 'Full Body', equipment: 'Machine', difficulty: 'Beginner' },
  { id: 'fallback-kettlebell-swing', name: 'Kettlebell Swing', category: 'Conditioning', muscle: 'Full Body', equipment: 'Kettlebell', difficulty: 'Intermediate' },
  { id: 'fallback-farmer-carry', name: 'Farmer Carry', category: 'Conditioning', muscle: 'Full Body', equipment: 'Dumbbells', difficulty: 'Beginner' },
];

const GOOGLE_CLIENT_IDS = [
  process.env.GOOGLE_WEB_CLIENT_ID,
  process.env.GOOGLE_ANDROID_CLIENT_ID,
  process.env.GOOGLE_IOS_CLIENT_ID,
  process.env.GOOGLE_EXPO_CLIENT_ID,
  process.env.GOOGLE_CLIENT_ID,
].filter(Boolean);

if (GOOGLE_CLIENT_IDS.length === 0) {
  console.warn('⚠️ No Google client IDs found in .env');
}

app.use(express.json());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      const allowedOrigins = [
        'http://localhost:8081',
        'http://localhost:19006',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
      ];

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, true);
    },
    credentials: true,
  })
);

const createJwtForUser = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role,
      username: user.username,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];

  if (!token) {
    console.warn('⚠️ Request without token to protected route:', req.path);
    return res.status(401).json({ message: 'No token provided.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      console.warn('⚠️ Token verification failed:', err.message);
      return res.status(403).json({
        message: 'Token invalid or expired.',
        detail: err.message,
      });
    }

    req.user = decoded;
    next();
  });
};

const buildUniqueUsername = async (rawName, email) => {
  const fallback = email?.split('@')[0] || 'user';

  const baseUsername = (rawName || fallback)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 20) || 'user';

  let username = baseUsername;
  let counter = 1;

  while (await prisma.user.findUnique({ where: { username } })) {
    username = `${baseUsername}_${counter}`;
    counter += 1;
  }

  return username;
};

const parseWorkoutDate = (date) => {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const normalizeExerciseName = (name = '') => name.trim().toLowerCase();

const getMuscleFromExerciseName = (name = '') => {
  const value = normalizeExerciseName(name);
  const groups = [
    { key: 'chest', label: 'Chest', keywords: ['bench', 'press', 'push-up', 'chest', 'fly'] },
    { key: 'back', label: 'Back', keywords: ['row', 'pulldown', 'pull-up', 'lat', 'face pull'] },
    { key: 'legs', label: 'Legs', keywords: ['squat', 'lunge', 'leg press', 'extension', 'glute', 'calf', 'deadlift', 'rdl', 'leg curl'] },
    { key: 'shoulders', label: 'Shoulders', keywords: ['shoulder', 'lateral raise', 'rear delt', 'overhead'] },
    { key: 'arms', label: 'Arms', keywords: ['curl', 'triceps', 'skull crusher', 'pushdown'] },
    { key: 'core', label: 'Core', keywords: ['plank', 'crunch', 'dead bug', 'core', 'side bend', 'mountain climber'] },
    { key: 'cardio', label: 'Cardio', keywords: ['bike', 'row erg', 'treadmill', 'interval', 'conditioning', 'carry'] },
  ];

  return groups.find((group) => group.keywords.some((keyword) => value.includes(keyword))) || {
    key: 'full-body',
    label: 'Full Body',
  };
};

const calculateLoggedSetVolume = (set) => {
  const reps = Number(set.reps) || 0;
  const weight = Number(set.weightKg) || 0;
  return reps * weight;
};

const summarizeSessions = (sessions = []) => {
  const bodyMap = new Map();
  const prs = new Map();
  let totalSets = 0;
  let totalVolumeKg = 0;

  sessions.forEach((session) => {
    (session.loggedSets || []).forEach((set) => {
      if (!set.completed) return;
      totalSets += 1;
      totalVolumeKg += calculateLoggedSetVolume(set);

      const muscle = getMuscleFromExerciseName(set.exerciseName);
      const currentBody = bodyMap.get(muscle.key) || { ...muscle, sets: 0, volumeKg: 0 };
      currentBody.sets += 1;
      currentBody.volumeKg += calculateLoggedSetVolume(set);
      bodyMap.set(muscle.key, currentBody);

      const weight = Number(set.weightKg) || 0;
      if (weight > 0) {
        const key = normalizeExerciseName(set.exerciseName);
        const currentPr = prs.get(key);
        if (!currentPr || weight > currentPr.weightKg) {
          prs.set(key, {
            exerciseName: set.exerciseName,
            weightKg: weight,
            reps: set.reps,
            sessionTitle: session.title,
            date: session.completedAt,
          });
        }
      }
    });
  });

  return {
    totalSessions: sessions.length,
    totalMinutes: sessions.reduce((sum, session) => sum + (Number(session.durationMinutes) || 0), 0),
    totalSets,
    totalVolumeKg: Math.round(totalVolumeKg),
    bodyParts: Array.from(bodyMap.values()).sort((a, b) => b.sets - a.sets),
    prs: Array.from(prs.values()).sort((a, b) => b.weightKg - a.weightKg).slice(0, 10),
  };
};

const normalizeWgerExercise = (exercise) => {
  const translation =
    exercise.translations?.find((item) => item.language === 2 && item.name) ||
    exercise.translations?.find((item) => item.name);

  return {
    id: `wger-${exercise.id}`,
    source: 'wger',
    name: translation?.name || exercise.name || 'Unnamed exercise',
    description: translation?.description
      ? translation.description.replace(/<[^>]*>/g, '').trim()
      : '',
    category: exercise.category?.name || 'Exercise',
    muscle: exercise.muscles?.[0]?.name_en || exercise.muscles?.[0]?.name || 'General',
    equipment: exercise.equipment?.[0]?.name || 'Bodyweight',
    difficulty: 'Beginner',
  };
};

const filterExercises = (exercises, { search = '', muscle = '', equipment = '', category = '' }) => {
  const normalizedSearch = search.toLowerCase().trim();
  return exercises.filter((exercise) => {
    const matchesSearch = !normalizedSearch || exercise.name.toLowerCase().includes(normalizedSearch);
    const matchesMuscle = !muscle || exercise.muscle.toLowerCase() === muscle.toLowerCase();
    const matchesEquipment = !equipment || exercise.equipment.toLowerCase() === equipment.toLowerCase();
    const matchesCategory = !category || exercise.category.toLowerCase() === category.toLowerCase();
    return matchesSearch && matchesMuscle && matchesEquipment && matchesCategory;
  });
};

// --- HEALTH CHECK ---
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/exercise-library', authenticateToken, async (req, res) => {
  const { search = '', muscle = '', equipment = '', category = '', limit = '40' } = req.query;
  const requestedLimit = Math.min(Math.max(Number(limit) || 40, 1), 80);

  try {
    const params = new URLSearchParams({
      limit: String(requestedLimit),
      language: '2',
    });

    if (search) {
      params.set('term', String(search));
    }

    const response = await fetch(`${WGER_API_BASE_URL}/exerciseinfo/?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`wger returned ${response.status}`);
    }

    const data = await response.json();
    const exercises = [
      ...(data.results || []).map(normalizeWgerExercise),
      ...fallbackExercises,
    ];

    return res.json({
      source: 'wger + local',
      exercises: filterExercises(exercises, { search, muscle, equipment, category }).slice(0, requestedLimit),
    });
  } catch (error) {
    console.warn('⚠️ Exercise API unavailable, using fallback library:', error.message);
    return res.json({
      source: 'fallback',
      exercises: filterExercises(fallbackExercises, { search, muscle, equipment, category }).slice(0, requestedLimit),
    });
  }
});

// --- AUTH ROUTES ---

// Signup
app.post('/api/auth/signup', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash: hashedPassword,
      },
    });

    return res.status(201).json({
      message: 'User created successfully.',
      userId: user.id,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const target = error.meta?.target || [];

      if (Array.isArray(target) && target.includes('username')) {
        return res.status(409).json({
          message: 'Username already exists.',
        });
      }

      if (Array.isArray(target) && target.includes('email')) {
        return res.status(409).json({
          message: 'Email already exists.',
        });
      }

      return res.status(409).json({
        message: 'Username or email already exists.',
      });
    }

    console.error('❌ Signup error:', error);
    return res.status(500).json({
      message: 'Something went wrong during signup.',
    });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: 'Email and password are required.',
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid credentials.',
      });
    }

    if (!user.passwordHash) {
      return res.status(401).json({
        message: 'This account uses Google Sign-In. Please sign in with Google.',
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
      return res.status(401).json({
        message: 'Invalid credentials.',
      });
    }

    const token = createJwtForUser(user);

    return res.json({
      token,
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    return res.status(500).json({
      message: 'Something went wrong during login.',
    });
  }
});

// Google OAuth
app.post('/api/auth/oauth/google', async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(400).json({
      message: 'Missing idToken.',
    });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: GOOGLE_CLIENT_IDS.length > 0 ? GOOGLE_CLIENT_IDS : undefined,
    });

    const payload = ticket.getPayload();

    if (!payload) {
      return res.status(401).json({
        message: 'Invalid Google token payload.',
      });
    }

    const { sub, email, email_verified, name } = payload;

    if (!email || !email_verified) {
      return res.status(401).json({
        message: 'Google account email is not verified.',
      });
    }

    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      const username = await buildUniqueUsername(name, email);

      user = await prisma.user.create({
        data: {
          username,
          email,
          passwordHash: '',
        },
      });
    }

    const token = createJwtForUser(user);

    return res.json({
      token,
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      googleSub: sub,
    });
  } catch (error) {
    console.error('❌ OAuth Google error:', error);
    return res.status(401).json({
      message: 'Google OAuth verification failed.',
      detail: error.message,
    });
  }
});

// --- PROTECTED ROUTES ---

// Get all training plans for authenticated user
app.get('/api/training-plans', authenticateToken, async (req, res) => {
  try {
    const plans = await prisma.trainingPlan.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        workouts: {
          include: {
            exercises: true,
            sessions: {
              orderBy: { completedAt: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    return res.json(plans);
  } catch (error) {
    console.error('❌ Get training plans error:', error);
    return res.status(500).json({
      message: 'Failed to fetch training plans.',
    });
  }
});

// Create training plan
app.post('/api/training-plans', authenticateToken, async (req, res) => {
  const { title, goal, difficulty } = req.body;

  if (!title || !goal || !difficulty) {
    return res.status(400).json({
      message: 'Title, goal and difficulty are required.',
    });
  }

  try {
    const plan = await prisma.trainingPlan.create({
      data: {
        userId: req.user.userId,
        title,
        goal,
        difficulty,
      },
    });

    return res.status(201).json(plan);
  } catch (error) {
    console.error('❌ Create training plan error:', error);
    return res.status(500).json({
      message: 'Failed to create training plan.',
    });
  }
});

// Get training plan by id
app.get('/api/training-plans/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const plan = await prisma.trainingPlan.findUnique({
      where: { id },
      include: {
        workouts: {
          include: {
            exercises: true,
            sessions: {
              orderBy: { completedAt: 'desc' },
              take: 3,
            },
          },
        },
      },
    });

    if (!plan || plan.userId !== req.user.userId) {
      return res.status(404).json({
        message: 'Training plan not found or unauthorized.',
      });
    }

    return res.json(plan);
  } catch (error) {
    console.error('❌ Get training plan error:', error);
    return res.status(500).json({
      message: 'Failed to fetch training plan.',
    });
  }
});

// Update training plan
app.put('/api/training-plans/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, goal, difficulty } = req.body;

  try {
    const existingPlan = await prisma.trainingPlan.findUnique({
      where: { id },
    });

    if (!existingPlan || existingPlan.userId !== req.user.userId) {
      return res.status(404).json({
        message: 'Training plan not found or unauthorized.',
      });
    }

    const updatedPlan = await prisma.trainingPlan.update({
      where: { id },
      data: {
        title: title ?? existingPlan.title,
        goal: goal ?? existingPlan.goal,
        difficulty: difficulty ?? existingPlan.difficulty,
      },
    });

    return res.json(updatedPlan);
  } catch (error) {
    console.error('❌ Update training plan error:', error);
    return res.status(500).json({
      message: 'Failed to update training plan.',
    });
  }
});

// Delete training plan
app.delete('/api/training-plans/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const existingPlan = await prisma.trainingPlan.findUnique({
      where: { id },
      include: {
        workouts: true,
      },
    });

    if (!existingPlan || existingPlan.userId !== req.user.userId) {
      return res.status(404).json({
        message: 'Training plan not found or unauthorized.',
      });
    }

    const workoutIds = existingPlan.workouts.map((workout) => workout.id);

    await prisma.$transaction([
      prisma.loggedSet.deleteMany({
        where: {
          workoutSession: {
            workoutId: { in: workoutIds },
          },
        },
      }),
      prisma.workoutSession.deleteMany({
        where: { workoutId: { in: workoutIds } },
      }),
      prisma.exercise.deleteMany({
        where: { workoutId: { in: workoutIds } },
      }),
      prisma.workout.deleteMany({
        where: { trainingPlanId: id },
      }),
      prisma.trainingPlan.delete({
        where: { id },
      }),
    ]);

    return res.json({
      message: 'Training plan deleted successfully.',
    });
  } catch (error) {
    console.error('❌ Delete training plan error:', error);
    return res.status(500).json({
      message: 'Failed to delete training plan.',
    });
  }
});

// Create workout inside training plan
app.post('/api/training-plans/:planId/workouts', authenticateToken, async (req, res) => {
  const { planId } = req.params;
  const { title, durationMinutes, date, notes, exercises = [] } = req.body;

  if (!title || !durationMinutes || !date) {
    return res.status(400).json({
      message: 'Title, durationMinutes and date are required.',
    });
  }

  const workoutDate = parseWorkoutDate(date);

  if (!workoutDate) {
    return res.status(400).json({
      message: 'Date must be a valid date.',
    });
  }

  try {
    const plan = await prisma.trainingPlan.findUnique({
      where: { id: planId },
    });

    if (!plan || plan.userId !== req.user.userId) {
      return res.status(404).json({
        message: 'Training plan not found or unauthorized.',
      });
    }

    const workout = await prisma.workout.create({
      data: {
        trainingPlanId: planId,
        userId: req.user.userId,
        title,
        durationMinutes: Number(durationMinutes),
        date: workoutDate,
        notes: notes || null,
        exercises: {
          create: Array.isArray(exercises)
            ? exercises.map((exercise) => ({
                name: exercise.name,
                sets: Number(exercise.sets) || 0,
                reps: exercise.reps === null || exercise.reps === undefined
                  ? null
                  : Number(exercise.reps),
                durationSeconds: exercise.durationSeconds || exercise.estimatedSeconds
                  ? Math.round(Number(exercise.durationSeconds || exercise.estimatedSeconds))
                  : null,
              })).filter((exercise) => exercise.name)
            : [],
        },
      },
      include: {
        exercises: true,
      },
    });

    return res.status(201).json(workout);
  } catch (error) {
    console.error('❌ Create workout error:', error);
    return res.status(500).json({
      message: 'Failed to create workout.',
    });
  }
});

// Create standalone or generated workout
app.post('/api/workouts', authenticateToken, async (req, res) => {
  const {
    title,
    durationMinutes,
    date,
    notes,
    trainingPlanId,
    exercises = [],
  } = req.body;

  if (!title || !durationMinutes) {
    return res.status(400).json({
      message: 'Title and durationMinutes are required.',
    });
  }

  const duration = Number(durationMinutes);

  if (!Number.isFinite(duration) || duration <= 0) {
    return res.status(400).json({
      message: 'durationMinutes must be a positive number.',
    });
  }

  const workoutDate = parseWorkoutDate(date || new Date());

  if (!workoutDate) {
    return res.status(400).json({
      message: 'Date must be a valid date.',
    });
  }

  try {
    if (trainingPlanId) {
      const plan = await prisma.trainingPlan.findUnique({
        where: { id: trainingPlanId },
      });

      if (!plan || plan.userId !== req.user.userId) {
        return res.status(404).json({
          message: 'Training plan not found or unauthorized.',
        });
      }
    }

    const workout = await prisma.workout.create({
      data: {
        trainingPlanId: trainingPlanId || null,
        userId: req.user.userId,
        title,
        durationMinutes: Math.round(duration),
        date: workoutDate,
        notes: notes || null,
        exercises: {
          create: Array.isArray(exercises)
            ? exercises.map((exercise) => ({
                name: exercise.name,
                sets: Number(exercise.sets) || 0,
                reps: exercise.reps === null || exercise.reps === undefined
                  ? null
                  : Number(exercise.reps),
                durationSeconds: exercise.estimatedSeconds || exercise.durationSeconds
                  ? Math.round(Number(exercise.estimatedSeconds || exercise.durationSeconds))
                  : null,
              })).filter((exercise) => exercise.name)
            : [],
        },
      },
      include: {
        exercises: true,
      },
    });

    return res.status(201).json(workout);
  } catch (error) {
    console.error('❌ Create generated workout error:', error);
    return res.status(500).json({
      message: 'Failed to create workout.',
    });
  }
});

// Get completed workout sessions
app.get('/api/workout-sessions', authenticateToken, async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 100);

  try {
    const sessions = await prisma.workoutSession.findMany({
      where: { userId: req.user.userId },
      orderBy: { completedAt: 'desc' },
      take: limit,
      include: {
        loggedSets: true,
        workout: {
          select: {
            id: true,
            title: true,
            trainingPlanId: true,
          },
        },
      },
    });

    return res.json(sessions);
  } catch (error) {
    console.error('❌ Get workout sessions error:', error);
    return res.status(500).json({
      message: 'Failed to load workout sessions.',
    });
  }
});

// Get training progress summary from completed sessions
app.get('/api/progress-summary', authenticateToken, async (req, res) => {
  try {
    const sessions = await prisma.workoutSession.findMany({
      where: { userId: req.user.userId },
      orderBy: { completedAt: 'desc' },
      include: {
        loggedSets: true,
      },
    });

    return res.json(summarizeSessions(sessions));
  } catch (error) {
    console.error('❌ Progress summary error:', error);
    return res.status(500).json({
      message: 'Failed to load progress summary.',
    });
  }
});

// Get performance history for one exercise
app.get('/api/exercises/performance', authenticateToken, async (req, res) => {
  const name = String(req.query.name || '').trim();

  if (!name) {
    return res.status(400).json({
      message: 'Exercise name is required.',
    });
  }

  try {
    const sets = await prisma.loggedSet.findMany({
      where: {
        exerciseName: {
          equals: name,
          mode: 'insensitive',
        },
        workoutSession: {
          userId: req.user.userId,
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        workoutSession: {
          select: {
            title: true,
            completedAt: true,
          },
        },
      },
      take: 100,
    });

    const completedSets = sets.filter((set) => set.completed);
    const bestWeight = completedSets.reduce((best, set) => Math.max(best, Number(set.weightKg) || 0), 0);
    const totalVolumeKg = completedSets.reduce((sum, set) => sum + calculateLoggedSetVolume(set), 0);

    return res.json({
      name,
      bestWeightKg: bestWeight,
      totalVolumeKg: Math.round(totalVolumeKg),
      totalSets: completedSets.length,
      history: sets,
    });
  } catch (error) {
    console.error('❌ Exercise performance error:', error);
    return res.status(500).json({
      message: 'Failed to load exercise performance.',
    });
  }
});

// Complete/log a workout session
app.post('/api/workout-sessions', authenticateToken, async (req, res) => {
  const {
    workoutId,
    title,
    startedAt,
    completedAt,
    durationMinutes,
    notes,
    loggedSets = [],
  } = req.body;

  if (!title || !durationMinutes) {
    return res.status(400).json({
      message: 'Title and durationMinutes are required.',
    });
  }

  const duration = Number(durationMinutes);
  if (!Number.isFinite(duration) || duration <= 0) {
    return res.status(400).json({
      message: 'durationMinutes must be a positive number.',
    });
  }

  const started = parseWorkoutDate(startedAt || new Date());
  const completed = parseWorkoutDate(completedAt || new Date());

  if (!started || !completed) {
    return res.status(400).json({
      message: 'startedAt and completedAt must be valid dates.',
    });
  }

  try {
    if (workoutId) {
      const workout = await prisma.workout.findUnique({
        where: { id: workoutId },
      });

      if (!workout || workout.userId !== req.user.userId) {
        return res.status(404).json({
          message: 'Workout not found or unauthorized.',
        });
      }
    }

    const session = await prisma.workoutSession.create({
      data: {
        userId: req.user.userId,
        workoutId: workoutId || null,
        title,
        startedAt: started,
        completedAt: completed,
        durationMinutes: Math.round(duration),
        notes: notes || null,
        loggedSets: {
          create: Array.isArray(loggedSets)
            ? loggedSets.map((set, index) => ({
                exerciseId: set.exerciseId || null,
                exerciseName: set.exerciseName || set.name,
                setNumber: Number(set.setNumber) || index + 1,
                reps: set.reps === null || set.reps === undefined ? null : Number(set.reps),
                weightKg: set.weightKg === null || set.weightKg === undefined || set.weightKg === ''
                  ? null
                  : Number(set.weightKg),
                durationSeconds: set.durationSeconds === null || set.durationSeconds === undefined
                  ? null
                  : Number(set.durationSeconds),
                completed: set.completed !== false,
              })).filter((set) => set.exerciseName)
            : [],
        },
      },
      include: {
        loggedSets: true,
        workout: {
          select: {
            id: true,
            title: true,
            trainingPlanId: true,
          },
        },
      },
    });

    return res.status(201).json(session);
  } catch (error) {
    console.error('❌ Create workout session error:', error);
    return res.status(500).json({
      message: 'Failed to create workout session.',
    });
  }
});

// Update workout
app.put('/api/workouts/:workoutId', authenticateToken, async (req, res) => {
  const { workoutId } = req.params;
  const { title, durationMinutes, date, notes } = req.body;

  try {
    const workout = await prisma.workout.findUnique({
      where: { id: workoutId },
    });

    if (!workout || workout.userId !== req.user.userId) {
      return res.status(404).json({
        message: 'Workout not found or unauthorized.',
      });
    }

    const nextDuration = durationMinutes === undefined
      ? workout.durationMinutes
      : Number(durationMinutes);

    if (!Number.isFinite(nextDuration) || nextDuration <= 0) {
      return res.status(400).json({
        message: 'durationMinutes must be a positive number.',
      });
    }

    const nextDate = date === undefined ? workout.date : parseWorkoutDate(date);

    if (!nextDate) {
      return res.status(400).json({
        message: 'Date must be a valid date.',
      });
    }

    const updatedWorkout = await prisma.workout.update({
      where: { id: workoutId },
      data: {
        title: title ?? workout.title,
        durationMinutes: Math.round(nextDuration),
        date: nextDate,
        notes: notes ?? workout.notes,
      },
      include: {
        exercises: true,
      },
    });

    return res.json(updatedWorkout);
  } catch (error) {
    console.error('❌ Update workout error:', error);
    return res.status(500).json({
      message: 'Failed to update workout.',
    });
  }
});

// Delete workout
app.delete('/api/workouts/:workoutId', authenticateToken, async (req, res) => {
  const { workoutId } = req.params;

  try {
    const workout = await prisma.workout.findUnique({
      where: { id: workoutId },
    });

    if (!workout || workout.userId !== req.user.userId) {
      return res.status(404).json({
        message: 'Workout not found or unauthorized.',
      });
    }

    await prisma.$transaction([
      prisma.loggedSet.deleteMany({
        where: {
          workoutSession: {
            workoutId,
          },
        },
      }),
      prisma.workoutSession.deleteMany({
        where: { workoutId },
      }),
      prisma.exercise.deleteMany({
        where: { workoutId },
      }),
      prisma.workout.delete({
        where: { id: workoutId },
      }),
    ]);

    return res.json({
      message: 'Workout deleted successfully.',
    });
  } catch (error) {
    console.error('❌ Delete workout error:', error);
    return res.status(500).json({
      message: 'Failed to delete workout.',
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
});
