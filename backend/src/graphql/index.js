import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { typeDefs } from "./typeDefs/index.js";
import { resolvers } from "./resolvers/index.js";

export function createApolloServer(httpServer) {
  const isProduction = process.env.NODE_ENV === "production";

  return new ApolloServer({
    typeDefs,
    resolvers,

    introspection: !isProduction,

    includeStacktraceInErrorResponses: !isProduction,

    plugins: [
      ApolloServerPluginDrainHttpServer({
        httpServer,
      }),
    ],

    formatError: (formattedError, error) => {
      if (formattedError.extensions?.code === "INTERNAL_SERVER_ERROR") {
        console.error("GraphQL internal error:", error);

        if (isProduction) {
          return {
            message: "Internal server error",
            extensions: {
              code: "INTERNAL_SERVER_ERROR",
            },
          };
        }
      }

      return formattedError;
    },
  });
}
