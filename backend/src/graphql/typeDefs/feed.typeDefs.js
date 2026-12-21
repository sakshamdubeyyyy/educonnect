export const feedTypeDefs = `#graphql

  enum FeedType {
    ALL
    FOLLOWING
    MY_COURSES
    TRENDING
  }

  type FeedPage {
    items: [DiscussionPost!]!
    hasMore: Boolean!
  }

  extend type Query {
    personalizedFeed(
      type: FeedType = ALL
      offset: Int = 0
      limit: Int = 10
    ): FeedPage!
  }
`;
