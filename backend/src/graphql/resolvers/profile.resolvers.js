import {
  getLearnerProfile,
  updateMyProfile,
} from "../../services/profile.service.js";

import { requireAuth, requireStudent } from "../utils/graphql.auth.js";

export const profileResolvers = {
  Query: {
    myProfile: async (parent, args, context) => {
      const user = requireStudent(context);

      return getLearnerProfile(context.prisma, user.id);
    },

    learnerProfile: async (parent, { userId }, context) => {
      requireAuth(context);

      return getLearnerProfile(context.prisma, userId);
    },
  },

  Mutation: {
    updateMyProfile: async (parent, { input }, context) => {
      const user = requireStudent(context);

      return updateMyProfile(context.prisma, user.id, input);
    },
  },
};
