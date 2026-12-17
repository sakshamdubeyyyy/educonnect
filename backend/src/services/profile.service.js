import {
  badUserInputError,
  notFoundError,
} from "../graphql/utils/graphql.errors.js";

const profileSelect = {
  id: true,
  userId: true,
  headline: true,
  bio: true,
  avatarUrl: true,
  location: true,
  website: true,
  githubUrl: true,
  linkedinUrl: true,
  interests: true,
  createdAt: true,
  updatedAt: true,

  user: {
    select: {
      id: true,
      name: true,
      createdAt: true,

      _count: {
        select: {
          followers: true,
          following: true,
          discussionPosts: true,
          enrollments: true,
        },
      },
    },
  },
};

function calculateProfileCompletion(profile) {
  const fields = [
    profile.headline,
    profile.bio,
    profile.avatarUrl,
    profile.location,
    profile.website,
    profile.githubUrl,
    profile.linkedinUrl,
    profile.interests.length > 0,
  ];

  const completedFields = fields.filter(Boolean).length;

  return Math.round((completedFields / fields.length) * 100);
}

async function formatProfile(prisma, profile) {
  const completedCourses = await prisma.enrollment.count({
    where: {
      userId: profile.userId,
      status: "COMPLETED",
    },
  });

  return {
    id: profile.id,
    userId: profile.userId,
    name: profile.user.name,

    headline: profile.headline,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl,
    location: profile.location,
    website: profile.website,
    githubUrl: profile.githubUrl,
    linkedinUrl: profile.linkedinUrl,
    interests: profile.interests,

    joinedAt: profile.user.createdAt.toISOString(),

    createdAt: profile.createdAt.toISOString(),

    updatedAt: profile.updatedAt.toISOString(),

    profileCompletion: calculateProfileCompletion(profile),

    stats: {
      followers: profile.user._count.followers,
      following: profile.user._count.following,
      posts: profile.user._count.discussionPosts,
      enrolledCourses: profile.user._count.enrollments,
      completedCourses,
    },
  };
}

export async function getLearnerProfile(prisma, userId) {
  const profile = await prisma.learnerProfile.findUnique({
    where: {
      userId,
    },
    select: profileSelect,
  });

  if (!profile) {
    throw notFoundError("Learner profile not found");
  }

  return formatProfile(prisma, profile);
}

function normalizeText(value, maxLength, field) {
  if (value === null) {
    return null;
  }

  if (typeof value !== "string") {
    throw badUserInputError(`${field} must be a string`);
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    throw badUserInputError(`${field} cannot exceed ${maxLength} characters`);
  }

  return normalized || null;
}

function normalizeUrl(value, field) {
  const normalized = normalizeText(value, 500, field);

  if (!normalized) {
    return null;
  }

  let url;

  try {
    url = new URL(normalized);
  } catch {
    throw badUserInputError(`${field} must be a valid URL`);
  }

  if (url.protocol !== "https:" || url.username || url.password) {
    throw badUserInputError(`${field} must use a valid HTTPS URL`);
  }

  return url.toString();
}

function normalizeInterests(interests) {
  if (!Array.isArray(interests) || interests.length > 10) {
    throw badUserInputError("A maximum of 10 interests is allowed");
  }

  const unique = new Map();

  for (const interest of interests) {
    const normalized = normalizeText(interest, 40, "Interest");

    if (normalized) {
      unique.set(normalized.toLowerCase(), normalized);
    }
  }

  return [...unique.values()];
}

function prepareProfileUpdate(input) {
  const data = {};

  const textFields = {
    headline: 120,
    bio: 1000,
    location: 100,
  };

  for (const [field, maxLength] of Object.entries(textFields)) {
    if (input[field] !== undefined) {
      data[field] = normalizeText(input[field], maxLength, field);
    }
  }

  const urlFields = ["avatarUrl", "website", "githubUrl", "linkedinUrl"];

  for (const field of urlFields) {
    if (input[field] !== undefined) {
      data[field] = normalizeUrl(input[field], field);
    }
  }

  if (input.interests !== undefined) {
    data.interests = normalizeInterests(input.interests);
  }

  return data;
}

export async function updateMyProfile(prisma, userId, input) {
  const data = prepareProfileUpdate(input);

  const existingProfile = await prisma.learnerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!existingProfile) {
    throw notFoundError("Learner profile not found");
  }

  if (Object.keys(data).length === 0) {
    return getLearnerProfile(prisma, userId);
  }

  const profile = await prisma.learnerProfile.update({
    where: {
      userId,
    },
    data,
    select: profileSelect,
  });

  return formatProfile(prisma, profile);
}
