/*
  Warnings:

  - A unique constraint covering the columns `[reporterId,targetType,targetId]` on the table `Reports` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `targetContent` to the `Reports` table without a default value. This is not possible if the table is not empty.
  - Added the required column `targetId` to the `Reports` table without a default value. This is not possible if the table is not empty.
  - Added the required column `targetType` to the `Reports` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ReportTarget" AS ENUM ('REVIEW', 'COMMENT');

-- DropForeignKey
ALTER TABLE "Reports" DROP CONSTRAINT "Reports_commentId_fkey";

-- DropForeignKey
ALTER TABLE "Reports" DROP CONSTRAINT "Reports_reviewId_fkey";

-- DropIndex
DROP INDEX "Reports_commentId_idx";

-- DropIndex
DROP INDEX "Reports_reporterId_commentId_key";

-- DropIndex
DROP INDEX "Reports_reporterId_reviewId_key";

-- DropIndex
DROP INDEX "Reports_reviewId_idx";

-- AlterTable
ALTER TABLE "Reports" ADD COLUMN     "targetAuthorId" INTEGER,
ADD COLUMN     "targetContent" TEXT NOT NULL,
ADD COLUMN     "targetId" INTEGER NOT NULL,
ADD COLUMN     "targetType" "ReportTarget" NOT NULL;

-- CreateIndex
CREATE INDEX "Reports_targetType_targetId_idx" ON "Reports"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "Reports_targetAuthorId_idx" ON "Reports"("targetAuthorId");

-- CreateIndex
CREATE UNIQUE INDEX "Reports_reporterId_targetType_targetId_key" ON "Reports"("reporterId", "targetType", "targetId");

-- AddForeignKey
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_targetAuthorId_fkey" FOREIGN KEY ("targetAuthorId") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Reviews"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "Comments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Con SetNull, al borrar el contenido pueden quedar los dos enlaces en null:
ALTER TABLE "Reports" DROP CONSTRAINT "Reports_exactly_one_target";
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_at_most_one_target" CHECK ("reviewId" IS NULL OR "commentId" IS NULL);