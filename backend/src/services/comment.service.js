import {
  unauthenticatedError,
  forbiddenError,
  badUserInputError,
  notFoundError,
} from "../graphql/utils/graphql.errors.js";

const commentInclude = {
  author: {
    select: {
      id: true,
      name: true,
    },
  },
};

async function ensurePostAccess(prisma, user, postId) {
  if (!user) {
    throw unauthenticatedError();
  }

  const post = await prisma.discussionPost.findUnique({
    where: { id: postId },
  });

  if (!post) {
    throw notFoundError("Discussion post not found");
  }

  if (post.courseId && user.role !== "ADMIN") {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        courseId: post.courseId,
        userId: user.id,
        status: {
          in: ["ACTIVE", "COMPLETED"],
        },
      },
    });

    if (!enrollment) {
      throw forbiddenError("You must be enrolled in this course");
    }
  }

  return post;
}

export { ensurePostAccess };

export async function createComment(prisma, user, input) {
  const { postId, content, parentId } = input;

  await ensurePostAccess(prisma, user, postId);

  const trimmedContent = content?.trim();

  if (!trimmedContent) {
    throw badUserInputError("Comment content is required");
  }

  if (trimmedContent.length > 2000) {
    throw badUserInputError("Comment cannot exceed 2000 characters");
  }

  if (parentId != null) {
    const parent = await prisma.discussionComment.findUnique({
      where: { id: parentId },
    });

    if (!parent) {
      throw notFoundError("Parent comment not found");
    }

    if (parent.postId !== postId) {
      throw badUserInputError("Parent comment belongs to another post");
    }

    if (parent.parentId !== null) {
      throw badUserInputError("Nested replies are not supported");
    }
  }

  return prisma.discussionComment.create({
    data: {
      postId,
      authorId: user.id,
      content: trimmedContent,
      parentId: parentId ?? null,
    },
    include: commentInclude,
  });
}

export async function getPostComments(
  prisma,
  user,
  postId,
  page = 1,
  limit = 10,
) {
  await ensurePostAccess(prisma, user, postId);

  page = Math.max(1, page);
  limit = Math.min(50, Math.max(1, limit));

  const skip = (page - 1) * limit;

  const where = {
    postId,
    parentId: null,
  };

  const [comments, totalCount] = await prisma.$transaction([
    prisma.discussionComment.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        ...commentInclude,
        replies: {
          orderBy: {
            createdAt: "asc",
          },
          include: commentInclude,
        },
      },
    }),

    prisma.discussionComment.count({
      where,
    }),
  ]);

  return {
    comments,
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit),
    hasNextPage: page * limit < totalCount,
  };
}

export async function updateComment(prisma, user, commentId, content) {
  if (!user) {
    throw unauthenticatedError();
  }

  const comment = await prisma.discussionComment.findUnique({
    where: { id: commentId },
  });

  if (!comment) {
    throw notFoundError("Comment not found");
  }

  await ensurePostAccess(prisma, user, comment.postId);

  if (comment.authorId !== user.id) {
    throw forbiddenError("You can only edit your own comments");
  }

  const trimmedContent = content?.trim();

  if (!trimmedContent) {
    throw badUserInputError("Comment content is required");
  }

  if (trimmedContent.length > 2000) {
    throw badUserInputError("Comment cannot exceed 2000 characters");
  }

  return prisma.discussionComment.update({
    where: {
      id: commentId,
    },
    data: {
      content: trimmedContent,
    },
    include: commentInclude,
  });
}

export async function deleteComment(prisma, user, commentId) {
  if (!user) {
    throw unauthenticatedError();
  }

  const comment = await prisma.discussionComment.findUnique({
    where: { id: commentId },
  });

  if (!comment) {
    throw notFoundError("Comment not found");
  }

  await ensurePostAccess(prisma, user, comment.postId);

  const isOwner = comment.authorId === user.id;

  const isAdmin = user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    throw forbiddenError("You cannot delete this comment");
  }

  await prisma.discussionComment.delete({
    where: {
      id: commentId,
    },
  });

  return true;
}
