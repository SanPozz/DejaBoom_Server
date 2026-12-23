-- CreateEnum
CREATE TYPE "ReportReason" AS ENUM ('SPAM', 'INAPPROPRIATE', 'HATE_SPEECH', 'HARASSMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'RESOLVED', 'DISMISSED');

-- CreateTable
CREATE TABLE "Reports" (
    "id" SERIAL NOT NULL,
    "reporterId" INTEGER NOT NULL,
    "reason" "ReportReason" NOT NULL,
    "details" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'PENDING',
    "reviewId" INTEGER,
    "commentId" INTEGER,
    "resolvedById" INTEGER,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Reports_status_createdAt_idx" ON "Reports"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Reports_reviewId_idx" ON "Reports"("reviewId");

-- CreateIndex
CREATE INDEX "Reports_commentId_idx" ON "Reports"("commentId");

-- CreateIndex
CREATE UNIQUE INDEX "Reports_reporterId_reviewId_key" ON "Reports"("reporterId", "reviewId");

-- CreateIndex
CREATE UNIQUE INDEX "Reports_reporterId_commentId_key" ON "Reports"("reporterId", "commentId");

-- AddForeignKey
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "Comments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
