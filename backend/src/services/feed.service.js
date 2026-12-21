import { Prisma } from "../generated/prisma/client.ts";
import { badUserInputError } from "../graphql/utils/graphql.errors.js";

export async function getPersonalizedFeed(
  prisma,
  userId,
  feedType = "ALL",
  offset = 0,
  limit = 10,
) {
  const safeOffset = Math.max(0, offset);
  const safeLimit = Math.min(50, Math.max(1, limit));

  const courseAccess = Prisma.sql`
    EXISTS (
      SELECT 1
      FROM "Enrollment" e
      WHERE e."courseId" = p."courseId"
        AND e."userId" = ${userId}
        AND e."status" = 'ACTIVE'
    )
  `;

  const visibility = Prisma.sql`
    (
      p."courseId" IS NULL
      OR ${courseAccess}
    )
  `;

  let filter = Prisma.sql`TRUE`;

  let orderBy = Prisma.sql`
    p."createdAt" DESC,
    p."id" DESC
  `;

  switch (feedType) {
    case "ALL":
      break;

    case "FOLLOWING":
      filter = Prisma.sql`
        EXISTS (
          SELECT 1
          FROM "Follow" f
          WHERE f."followingId" = p."authorId"
            AND f."followerId" = ${userId}
        )
      `;
      break;

    case "MY_COURSES":
      filter = courseAccess;
      break;

    case "TRENDING":
      filter = Prisma.sql`
        p."createdAt" >=
          NOW() - INTERVAL '7 days'
      `;

      orderBy = Prisma.sql`
        (
          p."likeCount" * 2
          + p."commentCount" * 3
        ) DESC,
        p."createdAt" DESC,
        p."id" DESC
      `;
      break;

    default:
      throw badUserInputError("Invalid feed type");
  }

  // Step 1: Use SQL for filtering, ranking and pagination
  const rows = await prisma.$queryRaw`
    SELECT p."id"
    FROM "DiscussionPost" p
    WHERE ${visibility}
      AND ${filter}
    ORDER BY ${orderBy}
    LIMIT ${safeLimit + 1}
    OFFSET ${safeOffset}
  `;

  // Step 2: Determine whether another page exists
  const hasMore = rows.length > safeLimit;

  // Step 3: Extract IDs of posts for the current page
  const postIds = rows.slice(0, safeLimit).map((row) => row.id);

  // Avoid unnecessary database queries
  if (postIds.length === 0) {
    return {
      items: [],
      hasMore: false,
    };
  }

  // Step 4: Fetch complete posts with relationships
  const posts = await prisma.discussionPost.findMany({
    where: {
      id: {
        in: postIds,
      },
    },

    include: {
      author: {
        select: {
          id: true,
          name: true,
        },
      },

      course: true,
    },
  });

  // Step 5: Create a lookup map
  const postMap = new Map(posts.map((post) => [post.id, post]));

  // Step 6: Preserve the ordering produced by SQL
  const items = postIds.map((id) => postMap.get(id)).filter(Boolean);

  return {
    items,
    hasMore,
  };
}
