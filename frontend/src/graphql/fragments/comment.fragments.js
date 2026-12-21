
import { gql } from "@apollo/client";

export const COMMENT_FRAGMENT = gql`
  fragment CommentCacheFields on DiscussionComment {
    id
    content
    postId
    parentId
    authorId
    createdAt
    updatedAt

    author {
      id
      name
    }

    replies {
      id
    }
  }
`;
