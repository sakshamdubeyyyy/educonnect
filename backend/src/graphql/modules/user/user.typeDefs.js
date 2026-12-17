export const userTypeDefs = `#graphql
  enum UserRole {
    ADMIN
    STUDENT
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
  }

  extend type Query {
    me: User!
  }
`;
