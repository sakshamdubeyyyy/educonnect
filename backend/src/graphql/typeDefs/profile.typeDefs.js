export const profileTypeDefs = `#graphql

  type ProfileStats {
    followers: Int!
    following: Int!
    posts: Int!
    enrolledCourses: Int!
    completedCourses: Int!
  }

  type LearnerProfile {
    id: ID!
    userId: ID!
    name: String!

    headline: String
    bio: String
    avatarUrl: String
    location: String

    website: String
    githubUrl: String
    linkedinUrl: String

    interests: [String!]!

    joinedAt: String!
    createdAt: String!
    updatedAt: String!

    profileCompletion: Int!
    stats: ProfileStats!
  }

  input UpdateProfileInput {
    headline: String
    bio: String
    avatarUrl: String
    location: String

    website: String
    githubUrl: String
    linkedinUrl: String

    interests: [String!]
  }

  extend type Query {
    myProfile: LearnerProfile!

    learnerProfile(
      userId: ID!
    ): LearnerProfile!
  }

  extend type Mutation {
    updateMyProfile(
      input: UpdateProfileInput!
    ): LearnerProfile!
  }

`;
