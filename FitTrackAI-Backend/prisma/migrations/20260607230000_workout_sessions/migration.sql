-- Add completed workout sessions and logged set history.
CREATE TABLE "WorkoutSession" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "workoutId" TEXT,
  "title" TEXT NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL,
  "durationMinutes" INTEGER NOT NULL,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "WorkoutSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LoggedSet" (
  "id" TEXT NOT NULL,
  "workoutSessionId" TEXT NOT NULL,
  "exerciseId" TEXT,
  "exerciseName" TEXT NOT NULL,
  "setNumber" INTEGER NOT NULL,
  "reps" INTEGER,
  "weightKg" DOUBLE PRECISION,
  "durationSeconds" INTEGER,
  "completed" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "LoggedSet_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "WorkoutSession"
  ADD CONSTRAINT "WorkoutSession_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "WorkoutSession"
  ADD CONSTRAINT "WorkoutSession_workoutId_fkey"
  FOREIGN KEY ("workoutId") REFERENCES "Workout"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "LoggedSet"
  ADD CONSTRAINT "LoggedSet_workoutSessionId_fkey"
  FOREIGN KEY ("workoutSessionId") REFERENCES "WorkoutSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "LoggedSet"
  ADD CONSTRAINT "LoggedSet_exerciseId_fkey"
  FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "WorkoutSession_userId_completedAt_idx" ON "WorkoutSession"("userId", "completedAt");
CREATE INDEX "LoggedSet_workoutSessionId_idx" ON "LoggedSet"("workoutSessionId");
CREATE INDEX "LoggedSet_exerciseName_idx" ON "LoggedSet"("exerciseName");
