import prisma from "../config/database.js";
import { ApiError } from "./api-error.js";
import { verifyAccessToken } from "./jwt.js";

export { verifyAccessToken };

export function getBearerToken(authorization) {
  if (typeof authorization !== "string") {
    return null;
  }

  const [scheme, token, ...extra] = authorization.trim().split(/\s+/);

  if (scheme?.toLowerCase() !== "bearer" || !token || extra.length) {
    return null;
  }

  return token;
}

export async function authenticateUser(authorization, db = prisma) {
  const token = getBearerToken(authorization);

  if (!token) {
    throw new ApiError(401, "Authentication required");
  }

  let payload;

  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }

  if (payload?.type !== "access") {
    throw new ApiError(401, "Invalid token type");
  }

  if (!payload.sub) {
    throw new ApiError(401, "Invalid token payload");
  }

  const user = await db.user.findUnique({
    where: {
      id: payload.sub,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!user) {
    throw new ApiError(401, "User no longer exists");
  }

  return user;
}
