import jwt from "jsonwebtoken";
import prisma from "../config/database.js";

import { ApiError } from "../utils/api-error.js";

import { hashPassword, comparePassword } from "../utils/password.js";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
} from "../utils/jwt.js";

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
};

// Student registration
export const register = async ({ name, email, password }) => {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new ApiError(409, "Email already registered");
  }

  const hashedPassword = await hashPassword(password);

  try {
    return await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "STUDENT",

        learnerProfile: {
          create: {},
        },
      },
      select: safeUserSelect,
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw new ApiError(409, "Email already registered");
    }

    throw error;
  }
};

// Create a user session
const createSession = async (user, db = prisma) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  const { exp } = jwt.decode(refreshToken);

  const expiresAt = new Date(exp * 1000);

  await db.refreshSession.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
    expiresAt,
  };
};

// User login
export const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const session = await createSession(user);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    ...session,
  };
};

// Refresh token rotation
export const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token missing");
  }

  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  if (payload.type !== "refresh") {
    throw new ApiError(401, "Invalid token type");
  }

  return prisma.$transaction(async (tx) => {
    const session = await tx.refreshSession.findUnique({
      where: {
        tokenHash: hashToken(refreshToken),
      },
      include: {
        user: true,
      },
    });

    if (
      !session ||
      session.userId !== payload.sub ||
      session.expiresAt <= new Date()
    ) {
      throw new ApiError(401, "Invalid session");
    }

    const deleted = await tx.refreshSession.deleteMany({
      where: { id: session.id },
    });

    if (deleted.count !== 1) {
      throw new ApiError(401, "Invalid session");
    }

    return createSession(session.user, tx);
  });
};

// Logout
export const logout = async (refreshToken) => {
  if (!refreshToken) return;

  await prisma.refreshSession.deleteMany({
    where: {
      tokenHash: hashToken(refreshToken),
    },
  });
};

// Get current user
export const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: safeUserSelect,
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};
