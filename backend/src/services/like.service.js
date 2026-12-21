import { ensurePostAccess } from "./comment.service.js";

export async function likePost(prisma, user, postId) {
  await ensurePostAccess(prisma, user, postId);

  return prisma.$transaction(async (tx) => {
    await tx.postLike.createMany({
      data: [
        {
          postId,
          userId: user.id,
        },
      ],
      skipDuplicates: true,
    });

    const post = await tx.discussionPost.findUniqueOrThrow({
      where: {
        id: postId,
      },
      select: {
        id: true,
        likeCount: true,
      },
    });

    return {
      postId: post.id,
      likeCount: post.likeCount,
      isLiked: true,
    };
  });
}

export async function unlikePost(prisma, user, postId) {
  await ensurePostAccess(prisma, user, postId);

  return prisma.$transaction(async (tx) => {
    await tx.postLike.deleteMany({
      where: {
        postId,
        userId: user.id,
      },
    });

    const post = await tx.discussionPost.findUniqueOrThrow({
      where: {
        id: postId,
      },
      select: {
        id: true,
        likeCount: true,
      },
    });

    return {
      postId: post.id,
      likeCount: post.likeCount,
      isLiked: false,
    };
  });
}

export async function hasUserLikedPost(prisma, userId, postId) {
  if (!userId) {
    return false;
  }

  const like = await prisma.postLike.findUnique({
    where: {
      postId_userId: {
        postId,
        userId,
      },
    },
    select: {
      id: true,
    },
  });

  return Boolean(like);
}
