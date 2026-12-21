-- AlterTable
ALTER TABLE "DiscussionComment" ADD COLUMN     "parentId" TEXT;

-- AlterTable
ALTER TABLE "DiscussionPost" ADD COLUMN     "commentCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "likeCount" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "DiscussionComment_parentId_idx" ON "DiscussionComment"("parentId");

-- AddForeignKey
ALTER TABLE "DiscussionComment" ADD CONSTRAINT "DiscussionComment_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "DiscussionComment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE OR REPLACE FUNCTION update_post_comment_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN

        UPDATE "DiscussionPost"
        SET "commentCount" = "commentCount" + 1
        WHERE "id" = NEW."postId";

        RETURN NEW;

    ELSIF TG_OP = 'DELETE' THEN

        UPDATE "DiscussionPost"
        SET "commentCount" = "commentCount" - 1
        WHERE "id" = OLD."postId";

        RETURN OLD;

    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER discussion_comment_count_trigger
AFTER INSERT OR DELETE
ON "DiscussionComment"
FOR EACH ROW
EXECUTE FUNCTION update_post_comment_count();

CREATE OR REPLACE FUNCTION update_post_like_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN

        UPDATE "DiscussionPost"
        SET "likeCount" = "likeCount" + 1
        WHERE "id" = NEW."postId";

        RETURN NEW;

    ELSIF TG_OP = 'DELETE' THEN

        UPDATE "DiscussionPost"
        SET "likeCount" = "likeCount" - 1
        WHERE "id" = OLD."postId";

        RETURN OLD;

    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER discussion_post_like_count_trigger
AFTER INSERT OR DELETE
ON "PostLike"
FOR EACH ROW
EXECUTE FUNCTION update_post_like_count();

UPDATE "DiscussionPost" AS p
SET "commentCount" = (
    SELECT COUNT(*)::INTEGER
    FROM "DiscussionComment" AS c
    WHERE c."postId" = p."id"
);

UPDATE "DiscussionPost" AS p
SET "likeCount" = (
    SELECT COUNT(*)::INTEGER
    FROM "PostLike" AS l
    WHERE l."postId" = p."id"
);

ALTER TABLE "DiscussionPost"
ADD CONSTRAINT discussion_comment_count_nonnegative
CHECK ("commentCount" >= 0);

ALTER TABLE "DiscussionPost"
ADD CONSTRAINT discussion_like_count_nonnegative
CHECK ("likeCount" >= 0);