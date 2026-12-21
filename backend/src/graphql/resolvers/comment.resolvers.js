import {
  createComment,
  getPostComments,
  updateComment,
  deleteComment,
} from "../../services/comment.service.js";

export const commentResolvers = {
  Query: {
    postComments: (_, { postId, page, limit }, { prisma, user }) => {
      return getPostComments(prisma, user, postId, page, limit);
    },
  },

  Mutation: {
    createComment: (_, { input }, { prisma, user }) => {
      return createComment(prisma, user, input);
    },

    updateComment: (_, { commentId, content }, { prisma, user }) => {
      return updateComment(prisma, user, commentId, content);
    },

    deleteComment: (_, { commentId }, { prisma, user }) => {
      return deleteComment(prisma, user, commentId);
    },
  },

  DiscussionComment: {
    replies: (parent, _, { prisma }) => {
      if (parent.replies) {
        return parent.replies;
      }

      if (parent.parentId !== null) {
        return [];
      }

      return prisma.discussionComment.findMany({
        where: {
          parentId: parent.id,
        },
        orderBy: {
          createdAt: "asc",
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    },

    createdAt: (parent) => new Date(parent.createdAt).toISOString(),

    updatedAt: (parent) => new Date(parent.updatedAt).toISOString(),
  },
};
