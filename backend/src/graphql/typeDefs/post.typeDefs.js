export const postTypeDefs = `#graphql
  type PostAuthor {
    id: ID!
    name: String!
  }

  type PostCourse {
    id: ID!
    title: String!
  }

  type DiscussionPost {
    id: ID!
    title: String!
    content: String!

    authorId: ID!
    courseId: ID

    author: PostAuthor!
    course: PostCourse

    likeCount: Int!
    commentCount: Int!
    isLiked: Boolean!
    isOwner: Boolean!

    createdAt: String!
    updatedAt: String!
  }

  type PostPageInfo {
    hasNextPage: Boolean!
    endCursor: String
  }

  type PostConnection {
    nodes: [DiscussionPost!]!
    pageInfo: PostPageInfo!
  }

  input CreatePostInput {
    title: String!
    content: String!
    courseId: ID
  }

  input UpdatePostInput {
    title: String!
    content: String!
  }

  type DeletePostPayload {
    success: Boolean!
    id: ID!
    message: String!
  }

  type PostLikePayload {
    postId: ID!
    likeCount: Int!
    isLiked: Boolean!
  }

  extend type Query {
    posts(
      first: Int = 10
      after: String
    ): PostConnection!

    coursePosts(
      courseId: ID!
      first: Int = 10
      after: String
    ): PostConnection!

    post(id: ID!): DiscussionPost!
  }

  extend type Mutation {
    createPost(
      input: CreatePostInput!
    ): DiscussionPost!

    updatePost(
      id: ID!
      input: UpdatePostInput!
    ): DiscussionPost!

    deletePost(
      id: ID!
    ): DeletePostPayload!

    likePost(
      postId: ID!
    ): PostLikePayload!

    unlikePost(
      postId: ID!
    ): PostLikePayload!
  }
`;
