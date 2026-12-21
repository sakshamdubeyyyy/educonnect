import {
  badUserInputError,
  notFoundError,
} from "../graphql/utils/graphql.errors.js";

// ======================================================
// Pagination Helper
// ======================================================

function getPagination(offset = 0, limit = 10) {
  return {
    skip: Math.max(0, offset),
    take: Math.min(50, Math.max(1, limit)),
  };
}

// ======================================================
// Public Learner Fields
// ======================================================

const learnerSelect = {
  id: true,
  name: true,
  learnerProfile: {
    select: {
      headline: true,
    },
  },
};

// ======================================================
// Follow Learner
// ======================================================

export async function followLearner(prisma, followerId, followingId) {
  // Prevent self-following
  if (followerId === followingId) {
    throw badUserInputError("You cannot follow yourself");
  }

  // Verify that the target learner exists
  const learner = await prisma.user.findFirst({
    where: {
      id: followingId,
      role: "STUDENT",
    },
  });

  if (!learner) {
    throw notFoundError("Learner not found");
  }

  // Create relationship without allowing duplicates
  await prisma.follow.createMany({
    data: [
      {
        followerId,
        followingId,
      },
    ],
    skipDuplicates: true,
  });

  return getFollowStatus(prisma, followerId, followingId);
}

// ======================================================
// Unfollow Learner
// ======================================================

export async function unfollowLearner(prisma, followerId, followingId) {
  // Delete the relationship if it exists
  await prisma.follow.deleteMany({
    where: {
      followerId,
      followingId,
    },
  });

  return getFollowStatus(prisma, followerId, followingId);
}

// ======================================================
// Get Follow Status
// ======================================================

export async function getFollowStatus(prisma, currentUserId, learnerId) {
  const [relationship, followerCount, followingCount] = await Promise.all([
    // Check whether the current user follows the learner
    prisma.follow.findFirst({
      where: {
        followerId: currentUserId,
        followingId: learnerId,
      },
    }),

    // Count the learner's followers
    prisma.follow.count({
      where: {
        followingId: learnerId,
      },
    }),

    // Count the users followed by the learner
    prisma.follow.count({
      where: {
        followerId: learnerId,
      },
    }),
  ]);

  return {
    learnerId,
    isFollowing: Boolean(relationship),
    followerCount,
    followingCount,
  };
}

// ======================================================
// Get Followers List
// ======================================================

export async function getFollowers(prisma, learnerId, offset = 0, limit = 10) {
  const { skip, take } = getPagination(offset, limit);

  const rows = await prisma.follow.findMany({
    where: {
      followingId: learnerId,
    },

    include: {
      follower: {
        select: learnerSelect,
      },
    },

    orderBy: [{ createdAt: "desc" }, { id: "desc" }],

    skip,
    take: take + 1,
  });

  return {
    items: rows.slice(0, take).map((row) => row.follower),
    hasMore: rows.length > take,
  };
}

// ======================================================
// Get Following List
// ======================================================

export async function getFollowing(prisma, learnerId, offset = 0, limit = 10) {
  const { skip, take } = getPagination(offset, limit);

  const rows = await prisma.follow.findMany({
    where: {
      followerId: learnerId,
    },

    include: {
      following: {
        select: learnerSelect,
      },
    },

    orderBy: [{ createdAt: "desc" }, { id: "desc" }],

    skip,
    take: take + 1,
  });

  return {
    items: rows.slice(0, take).map((row) => row.following),
    hasMore: rows.length > take,
  };
}

// ======================================================
// Discover Learners
// ======================================================

export async function discoverLearners(
  prisma,
  currentUserId,
  search = "",
  offset = 0,
  limit = 10,
) {
  const { skip, take } = getPagination(offset, limit);

  const searchTerm = search?.trim() || "";

  const rows = await prisma.user.findMany({
    where: {
      // Exclude the currently logged-in user
      id: {
        not: currentUserId,
      },

      // Only discover students
      role: "STUDENT",

      // Search by name or profile headline
      ...(searchTerm && {
        OR: [
          {
            name: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
          {
            learnerProfile: {
              is: {
                headline: {
                  contains: searchTerm,
                  mode: "insensitive",
                },
              },
            },
          },
        ],
      }),
    },

    // Return only public learner information
    select: learnerSelect,

    orderBy: [{ name: "asc" }, { id: "asc" }],

    skip,
    take: take + 1,
  });

  return {
    items: rows.slice(0, take),
    hasMore: rows.length > take,
  };
}
