import { resolvers as existingResolvers } from "../resolvers.js";

import { profileResolvers } from "./profile.resolvers.js";

export const resolvers = {
  ...existingResolvers,
  ...profileResolvers,

  Query: {
    ...existingResolvers.Query,
    ...profileResolvers.Query,
  },

  Mutation: {
    ...existingResolvers.Mutation,
    ...profileResolvers.Mutation,
  },
};
