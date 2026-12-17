import { requireAuth } from "../../utils/graphql.auth.js";

export const userResolvers = {
  Query: {
    me: (_parent, _args, context) => {
      return requireAuth(context);
    },
  },
};
