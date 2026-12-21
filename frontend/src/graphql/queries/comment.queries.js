import { gql } from "@apollo/client";

export const GET_POST_COMMENTS = gql`
  query GetPostComments($postId: ID!, $page: Int, $limit: Int) {
    postComments(postId: $postId, page: $page, limit: $limit) {
      totalCount
      page
      limit
      totalPages
      hasNextPage

      comments {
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
        }
      }
    }
  }
`;
