import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  ApolloLink,
  Observable,
} from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { ErrorLink } from "@apollo/client/link/error";
import { CombinedGraphQLErrors } from "@apollo/client/errors";

import {
  getAccessToken,
  refreshAccessToken,
  clearAccessToken,
} from "../api/axios";

// GraphQL HTTP endpoint
const httpLink = new HttpLink({
  uri: import.meta.env.VITE_GRAPHQL_URL,
  credentials: "include",
});

// Attach the current JWT access token
const authLink = new SetContextLink((previousContext) => {
  const token = getAccessToken();

  return {
    headers: {
      ...previousContext.headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

// Handle authentication errors and refresh expired tokens
const errorLink = new ErrorLink(({ error, operation, forward }) => {
  const isUnauthenticated =
    (CombinedGraphQLErrors.is(error) &&
      error.errors.some(
        (graphQLError) => graphQLError.extensions?.code === "UNAUTHENTICATED",
      )) ||
    error?.statusCode === 401;

  if (!isUnauthenticated) {
    return;
  }

  // Prevent infinite retry loops
  if (operation.getContext().authRetried) {
    return;
  }

  operation.setContext({
    authRetried: true,
  });

  return new Observable((observer) => {
    let subscription;
    let cancelled = false;

    refreshAccessToken()
      .then((token) => {
        if (cancelled) return;

        operation.setContext(({ headers = {} }) => ({
          headers: {
            ...headers,
            authorization: `Bearer ${token}`,
          },
        }));

        subscription = forward(operation).subscribe({
          next: (result) => observer.next(result),
          error: (error) => observer.error(error),
          complete: () => observer.complete(),
        });
      })
      .catch((error) => {
        if (cancelled) return;

        clearAccessToken();

        window.dispatchEvent(new Event("auth:expired"));

        observer.error(error);
      });

    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  });
});

// Apollo Client configuration
const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),

  cache: new InMemoryCache({
    typePolicies: {
      LearnerProfile: {
        keyFields: ["id"],
      },
    },
  }),
});

export default apolloClient;
