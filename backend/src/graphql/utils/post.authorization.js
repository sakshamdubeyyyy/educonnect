import {
  unauthenticatedError,
  forbiddenError,
  notFoundError,
} from "./graphql.errors.js";

export function requireAuthenticatedUser(user) {
  if (!user?.id) {
    throw unauthenticatedError();
  }

  return user;
}

export function requirePostOwner(post, user) {
  requireAuthenticatedUser(user);

  if (post.authorId !== user.id) {
    throw forbiddenError("You are not authorized to modify this post");
  }
}

export async function requireCourseAccess(prisma, user, courseId) {
  requireAuthenticatedUser(user);

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true },
  });

  if (!course) {
    throw notFoundError("Course not found");
  }

  if (user.role === "ADMIN") {
    return course;
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      userId: user.id,
      courseId,
      status: {
        in: ["ACTIVE", "COMPLETED"],
      },
    },
  });

  if (!enrollment) {
    throw forbiddenError(
      "You must be enrolled in this course to access its discussions",
    );
  }

  return course;
}
