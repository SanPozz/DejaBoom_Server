-- CreateEnum
CREATE TYPE "ReportAction" AS ENUM ('NONE', 'USER_WARNED', 'CONTENT_REMOVED');

-- AlterTable
ALTER TABLE "Reports" ADD COLUMN     "action" "ReportAction",
ADD COLUMN     "resolutionNote" TEXT;
