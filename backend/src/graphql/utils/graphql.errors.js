import { GraphQLError } from "graphql";

export function unauthenticatedError(message = "Authentication required") {
  return new GraphQLError(message, {
    extensions: {
      code: "UNAUTHENTICATED",
    },
  });
}

export function forbiddenError(message = "Access denied") {
  return new GraphQLError(message, {
    extensions: {
      code: "FORBIDDEN",
    },
  });
}

export function badUserInputError(message) {
  return new GraphQLError(message, {
    extensions: {
      code: "BAD_USER_INPUT",
    },
  });
}

export function notFoundError(message = "Resource not found") {
  return new GraphQLError(message, {
    extensions: {
      code: "NOT_FOUND",
    },
  });
}

export function conflictError(message) {
  return new GraphQLError(message, {
    extensions: {
      code: "CONFLICT",
    },
  });
}
