export const commentTypeDefs = `#graphql

  type DiscussionComment {
    id: ID!
    content: String!
    postId: ID!
    authorId: ID!
    parentId: ID
    author: User!
    replies: [DiscussionComment!]!
    createdAt: String!
    updatedAt: String!
  }

  type CommentConnection {
    comments: [DiscussionComment!]!
    totalCount: Int!
    page: Int!
    limit: Int!
    totalPages: Int!
    hasNextPage: Boolean!
  }

  input CreateCommentInput {
    postId: ID!
    content: String!
    parentId: ID
  }

  extend type Query {
    postComments(
      postId: ID!
      page: Int = 1
      limit: Int = 10
    ): CommentConnection!
  }

  extend type Mutation {
    createComment(
      input: CreateCommentInput!
    ): DiscussionComment!

    updateComment(
      commentId: ID!
      content: String!
    ): DiscussionComment!

    deleteComment(
      commentId: ID!
    ): Boolean!
  }
`;
