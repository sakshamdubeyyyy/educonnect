import { resolvers as existingResolvers } from "../resolvers.js";
import { profileResolvers } from "./profile.resolvers.js";
import { postResolvers } from "./post.resolvers.js";
import { commentResolvers } from "./comment.resolvers.js";

export const resolvers = {
  ...existingResolvers,
  ...profileResolvers,
  ...postResolvers,
  ...commentResolvers,

  Query: {
    ...existingResolvers.Query,
    ...profileResolvers.Query,
    ...postResolvers.Query,
    ...commentResolvers.Query,
  },

  Mutation: {
    ...existingResolvers.Mutation,
    ...profileResolvers.Mutation,
    ...postResolvers.Mutation,
    ...commentResolvers.Mutation,
  },
  DiscussionPost: postResolvers.DiscussionPost,
  DiscussionComment: commentResolvers.DiscussionComment,
};
