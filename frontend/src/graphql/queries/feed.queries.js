import { gql } from "@apollo/client";

export const GET_PERSONALIZED_FEED = gql`
  query GetPersonalizedFeed($type: FeedType, $offset: Int, $limit: Int) {
    personalizedFeed(type: $type, offset: $offset, limit: $limit) {
      items {
        id
        title
        content
        createdAt
        likeCount
        commentCount
        isLiked

        author {
          id
          name
        }
      }
      hasMore
    }
  }
`;
