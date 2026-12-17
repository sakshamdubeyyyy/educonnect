import { unauthenticatedError, forbiddenError } from "./graphql.errors.js";

export function requireAuth(context) {
  if (!context.user) {
    throw unauthenticatedError();
  }

  return context.user;
}

export function requireStudent(context) {
  const user = requireAuth(context);

  if (user.role !== "STUDENT") {
    throw forbiddenError("Only students can access this operation");
  }

  return user;
}
