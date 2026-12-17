import { authenticateUser } from "../utils/auth.utils.js";
import { ApiError } from "../utils/api-error.js";
import { unauthenticatedError } from "./utils/graphql.errors.js";

export async function createGraphQLContext({ req, prisma }) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return {
      prisma,
      user: null,
    };
  }

  try {
    const user = await authenticateUser(authorization, prisma);

    return {
      prisma,
      user,
    };
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      throw unauthenticatedError(error.message);
    }

    throw error;
  }
}
