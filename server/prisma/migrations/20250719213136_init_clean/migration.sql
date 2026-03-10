-- CreateEnum
CREATE TYPE "SecurityLevel" AS ENUM ('unknown', 'secure', 'moderate', 'high_risk', 'no_access');

-- CreateEnum
CREATE TYPE "AccessibilityStatus" AS ENUM ('unknown', 'fully_accessible', 'partially_accessible', 'inaccessible');

-- AlterTable
ALTER TABLE "Zone" ADD COLUMN     "accessibility" "AccessibilityStatus" NOT NULL DEFAULT 'unknown',
ADD COLUMN     "affectedPopulation" INTEGER,
ADD COLUMN     "mainNeeds" TEXT[],
ADD COLUMN     "securityLevel" "SecurityLevel" NOT NULL DEFAULT 'unknown';
