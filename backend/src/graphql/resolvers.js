import { userResolvers } from "./modules/user/user.resolvers.js";

export const resolvers = {
  Query: {
    health: () => {
      return "EduConnect GraphQL API is running";
    },

    ...userResolvers.Query,
  },
};
