-- DropForeignKey
ALTER TABLE "Workout" DROP CONSTRAINT "Workout_trainingPlanId_fkey";

-- AlterTable
ALTER TABLE "Workout" ALTER COLUMN "trainingPlanId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Workout" ADD CONSTRAINT "Workout_trainingPlanId_fkey" FOREIGN KEY ("trainingPlanId") REFERENCES "TrainingPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
