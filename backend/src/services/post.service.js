import {
  badUserInputError,
  notFoundError,
} from "../graphql/utils/graphql.errors.js";
import {
  requireAuthenticatedUser,
  requirePostOwner,
  requireCourseAccess,
} from "../graphql/utils/post.authorization.js";

const postInclude = {
  author: {
    select: {
      id: true,
      name: true,
    },
  },
  course: {
    select: {
      id: true,
      title: true,
    },
  },
  _count: {
    select: {
      comments: true,
      likes: true,
    },
  },
};

function formatPost(post, user) {
  return {
    ...post,
    likeCount: post._count.likes,
    commentCount: post._count.comments,
    isOwner: post.authorId === user.id,
  };
}

function validatePostInput(input) {
  const title = input.title?.trim();
  const content = input.content?.trim();

  if (!title || title.length < 3) {
    throw badUserInputError("Title must contain at least 3 characters");
  }

  if (title.length > 150) {
    throw badUserInputError("Title cannot exceed 150 characters");
  }

  if (!content || content.length < 10) {
    throw badUserInputError("Content must contain at least 10 characters");
  }

  if (content.length > 5000) {
    throw badUserInputError("Content cannot exceed 5000 characters");
  }

  return { title, content };
}

export async function createPost(prisma, user, input) {
  requireAuthenticatedUser(user);

  const { title, content } = validatePostInput(input);

  const courseId = input.courseId ?? null;

  if (courseId !== null) {
    await requireCourseAccess(prisma, user, courseId);
  }

  const post = await prisma.discussionPost.create({
    data: {
      title,
      content,
      authorId: user.id,
      courseId,
    },
    include: postInclude,
  });

  return formatPost(post, user);
}
function encodeCursor(post) {
  return Buffer.from(
    JSON.stringify({
      id: post.id,
      createdAt: post.createdAt.toISOString(),
    }),
  ).toString("base64url");
}

function decodeCursor(cursor) {
  try {
    const value = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));

    const createdAt = new Date(value.createdAt);

    if (
      typeof value.id !== "string" ||
      !value.id ||
      Number.isNaN(createdAt.getTime())
    ) {
      throw new Error("Invalid cursor");
    }

    return {
      id: value.id,
      createdAt,
    };
  } catch {
    throw badUserInputError("Invalid pagination cursor");
  }
}

async function paginatePosts(prisma, user, where, { first = 10, after } = {}) {
  if (!Number.isInteger(first) || first < 1 || first > 50) {
    throw badUserInputError("Page size must be between 1 and 50");
  }

  const cursor = after ? decodeCursor(after) : null;

  const cursorFilter = cursor
    ? {
        OR: [
          {
            createdAt: {
              lt: cursor.createdAt,
            },
          },
          {
            createdAt: cursor.createdAt,
            id: {
              lt: cursor.id,
            },
          },
        ],
      }
    : {};

  const posts = await prisma.discussionPost.findMany({
    where: {
      AND: [where, cursorFilter],
    },
    include: postInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: first + 1,
  });

  const hasNextPage = posts.length > first;

  const nodes = posts.slice(0, first);

  return {
    nodes: nodes.map((post) => formatPost(post, user)),
    pageInfo: {
      hasNextPage,
      endCursor: nodes.length ? encodeCursor(nodes[nodes.length - 1]) : null,
    },
  };
}

export async function getPosts(prisma, user, pagination) {
  requireAuthenticatedUser(user);

  return paginatePosts(
    prisma,
    user,
    {
      courseId: null,
    },
    pagination,
  );
}

export async function getCoursePosts(prisma, user, courseId, pagination) {
  await requireCourseAccess(prisma, user, courseId);

  return paginatePosts(prisma, user, { courseId }, pagination);
}

export async function getPostById(prisma, user, postId) {
  requireAuthenticatedUser(user);

  const post = await prisma.discussionPost.findUnique({
    where: {
      id: postId,
    },
    include: postInclude,
  });

  if (!post) {
    throw notFoundError("Post not found");
  }

  if (post.courseId) {
    await requireCourseAccess(prisma, user, post.courseId);
  }

  return formatPost(post, user);
}

export async function updatePost(prisma, user, postId, input) {
  const post = await getPostById(prisma, user, postId);

  requirePostOwner(post, user);

  const { title, content } = validatePostInput(input);

  const updatedPost = await prisma.discussionPost.update({
    where: {
      id: postId,
      authorId: user.id,
    },
    data: {
      title,
      content,
    },
    include: postInclude,
  });

  return formatPost(updatedPost, user);
}

export async function deletePost(prisma, user, postId) {
  requireAuthenticatedUser(user);

  const post = await prisma.discussionPost.findUnique({
    where: { id: postId },
  });

  if (!post) {
    throw notFoundError("Post not found");
  }

  requirePostOwner(post, user);

  await prisma.discussionPost.delete({
    where: {
      id: postId,
      authorId: user.id,
    },
  });

  return {
    success: true,
    id: postId,
    message: "Post deleted successfully",
  };
}
