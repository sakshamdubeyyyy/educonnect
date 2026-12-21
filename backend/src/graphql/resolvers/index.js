import { resolvers as existingResolvers } from "../resolvers.js";
import { profileResolvers } from "./profile.resolvers.js";
import { postResolvers } from "./post.resolvers.js";
import { commentResolvers } from "./comment.resolvers.js";
import { followResolvers } from "./follow.resolvers.js";
import { feedResolvers } from "./feed.resolvers.js";

export const resolvers = {
  ...existingResolvers,
  ...profileResolvers,
  ...postResolvers,
  ...commentResolvers,
  ...followResolvers,
  ...feedResolvers,

  Query: {
    ...existingResolvers.Query,
    ...profileResolvers.Query,
    ...postResolvers.Query,
    ...commentResolvers.Query,
    ...followResolvers.Query,
    ...feedResolvers.Query,
  },

  Mutation: {
    ...existingResolvers.Mutation,
    ...profileResolvers.Mutation,
    ...postResolvers.Mutation,
    ...commentResolvers.Mutation,
    ...followResolvers.Mutation,
  },
  DiscussionPost: postResolvers.DiscussionPost,
  DiscussionComment: commentResolvers.DiscussionComment,
  LearnerSummary: followResolvers.LearnerSummary,
};
