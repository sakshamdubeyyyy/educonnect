import { userTypeDefs } from "./modules/user/user.typeDefs.js";

const baseTypeDefs = `#graphql
  type Query {
    health: String!
  }
`;

export const typeDefs = [baseTypeDefs, userTypeDefs];
