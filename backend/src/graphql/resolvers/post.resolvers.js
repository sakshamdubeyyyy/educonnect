import * as postService from "../../services/post.service.js";
import {
  likePost,
  unlikePost,
  hasUserLikedPost,
} from "../../services/like.service.js";

export const postResolvers = {
  Query: {
    posts: (_, args, { prisma, user }) =>
      postService.getPosts(prisma, user, args),

    coursePosts: (_, { courseId, first, after }, { prisma, user }) =>
      postService.getCoursePosts(prisma, user, courseId, { first, after }),

    post: (_, { id }, { prisma, user }) =>
      postService.getPostById(prisma, user, id),
  },

  Mutation: {
    createPost: (_, { input }, { prisma, user }) =>
      postService.createPost(prisma, user, input),

    updatePost: (_, { id, input }, { prisma, user }) =>
      postService.updatePost(prisma, user, id, input),

    deletePost: (_, { id }, { prisma, user }) =>
      postService.deletePost(prisma, user, id),

    likePost: (_, { postId }, { prisma, user }) =>
      likePost(prisma, user, postId),

    unlikePost: (_, { postId }, { prisma, user }) =>
      unlikePost(prisma, user, postId),
  },

  DiscussionPost: {
    createdAt: (post) => post.createdAt.toISOString(),

    updatedAt: (post) => post.updatedAt.toISOString(),

    isLiked: (parent, _, { prisma, user }) =>
      hasUserLikedPost(prisma, user?.id, parent.id),
  },
};
