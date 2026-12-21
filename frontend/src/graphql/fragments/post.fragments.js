import { gql } from "@apollo/client";

export const POST_FIELDS = gql`
  fragment PostFields on DiscussionPost {
    id
    title
    content
    authorId
    courseId

    author {
      id
      name
    }

    course {
      id
      title
    }

    likeCount
    commentCount
    isLiked
    isOwner

    createdAt
    updatedAt
  }
`;
