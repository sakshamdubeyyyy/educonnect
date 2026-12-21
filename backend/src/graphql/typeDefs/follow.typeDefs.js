export const followTypeDefs = `#graphql

  type FollowPayload {
    learnerId: ID!
    isFollowing: Boolean!
    followerCount: Int!
    followingCount: Int!
  }

  type LearnerSummary {
    id: ID!
    name: String!
    headline: String
    isFollowing: Boolean!
    followerCount: Int!
    followingCount: Int!
  }

  type LearnerPage {
    items: [LearnerSummary!]!
    hasMore: Boolean!
  }

  extend type Query {
    followStatus(
      learnerId: ID!
    ): FollowPayload!

    followers(
      learnerId: ID!
      offset: Int = 0
      limit: Int = 10
    ): LearnerPage!

    following(
      learnerId: ID!
      offset: Int = 0
      limit: Int = 10
    ): LearnerPage!

    discoverLearners(
      search: String
      offset: Int = 0
      limit: Int = 10
    ): LearnerPage!
  }

  extend type Mutation {
    followLearner(
      learnerId: ID!
    ): FollowPayload!

    unfollowLearner(
      learnerId: ID!
    ): FollowPayload!
  }
`;
