-- DropIndex
DROP INDEX "Follow_followingId_idx";

-- CreateIndex
CREATE INDEX "Follow_followingId_createdAt_idx" ON "Follow"("followingId", "createdAt");

-- CreateIndex
CREATE INDEX "Follow_followerId_createdAt_idx" ON "Follow"("followerId", "createdAt");

CREATE INDEX IF NOT EXISTS "DiscussionPost_course_feed_idx"
ON "DiscussionPost" (
    "courseId",
    "createdAt" DESC,
    "id" DESC
);