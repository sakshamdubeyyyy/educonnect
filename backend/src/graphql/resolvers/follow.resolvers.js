import {
  followLearner,
  unfollowLearner,
  getFollowStatus,
  getFollowers,
  getFollowing,
  discoverLearners,
} from "../../services/follow.service.js";

import {
  unauthenticatedError,
  forbiddenError,
} from "../utils/graphql.errors.js";

function requireUser(context) {
  if (!context.user?.id) {
    throw unauthenticatedError();
  }

  return context.user.id;
}

function requireLearner(context) {
  const userId = requireUser(context);

  if (context.user.role !== "STUDENT") {
    throw forbiddenError("Only learners can follow other learners");
  }

  return userId;
}

export const followResolvers = {
  Query: {
    followStatus: (_, { learnerId }, context) => {
      const userId = requireUser(context);

      return getFollowStatus(context.prisma, userId, learnerId);
    },

    followers: (_, { learnerId, offset, limit }, context) => {
      requireUser(context);

      return getFollowers(context.prisma, learnerId, offset, limit);
    },

    following: (_, { learnerId, offset, limit }, context) => {
      requireUser(context);

      return getFollowing(context.prisma, learnerId, offset, limit);
    },

    discoverLearners: (_, { search, offset, limit }, context) => {
      const userId = requireUser(context);

      return discoverLearners(context.prisma, userId, search, offset, limit);
    },
  },

  Mutation: {
    followLearner: (_, { learnerId }, context) => {
      const userId = requireLearner(context);

      return followLearner(context.prisma, userId, learnerId);
    },

    unfollowLearner: (_, { learnerId }, context) => {
      const userId = requireLearner(context);

      return unfollowLearner(context.prisma, userId, learnerId);
    },
  },

  LearnerSummary: {
    headline: (parent) => parent.learnerProfile?.headline ?? null,

    isFollowing: async (parent, _, context) => {
      const userId = requireUser(context);

      const relationship = await context.prisma.follow.findFirst({
        where: {
          followerId: userId,
          followingId: parent.id,
        },
      });

      return Boolean(relationship);
    },

    followerCount: (parent, _, context) =>
      context.prisma.follow.count({
        where: {
          followingId: parent.id,
        },
      }),

    followingCount: (parent, _, context) =>
      context.prisma.follow.count({
        where: {
          followerId: parent.id,
        },
      }),
  },
};
