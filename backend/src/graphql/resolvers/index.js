import { resolvers as existingResolvers } from "../resolvers.js";
import { profileResolvers } from "./profile.resolvers.js";
import { postResolvers } from "./post.resolvers.js";

export const resolvers = {
  ...existingResolvers,
  ...profileResolvers,
  ...postResolvers,

  Query: {
    ...existingResolvers.Query,
    ...profileResolvers.Query,
    ...postResolvers.Query,
  },

  Mutation: {
    ...existingResolvers.Mutation,
    ...profileResolvers.Mutation,
    ...postResolvers.Mutation,
  },
  DiscussionPost: postResolvers.DiscussionPost,
};
