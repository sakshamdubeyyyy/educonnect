import { getPersonalizedFeed } from "../../services/feed.service.js";
import { unauthenticatedError } from "../utils/graphql.errors.js";

export const feedResolvers = {
  Query: {
    personalizedFeed: (_, { type, offset, limit }, context) => {
      if (!context.user?.id) {
        throw unauthenticatedError();
      }

      return getPersonalizedFeed(
        context.prisma,
        context.user.id,
        type,
        offset,
        limit,
      );
    },
  },
};
