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

import { pagePagination } from "./pagination";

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

// Merge cursor-based paginated discussion posts
function mergePostPages(existing, incoming, { args, readField }) {
  // Initial request or refetch replaces the existing page
  if (!args?.after || !existing) {
    return incoming;
  }

  const nodes = [...existing.nodes];

  const existingIds = new Set(nodes.map((node) => readField("id", node)));

  // Append new posts without introducing duplicates
  for (const node of incoming.nodes) {
    const id = readField("id", node);

    if (!existingIds.has(id)) {
      nodes.push(node);
      existingIds.add(id);
    }
  }

  return {
    ...incoming,
    nodes,
  };
}

// Filter references to deleted or evicted posts
function readPostPage(existing, { canRead }) {
  if (!existing) return undefined;

  return {
    ...existing,
    nodes: existing.nodes.filter(canRead),
  };
}

// Apollo cache configuration
const cache = new InMemoryCache({
  typePolicies: {
    // Existing learner profile normalization
    LearnerProfile: {
      keyFields: ["id"],
    },

    // Learner discovery and follow relationships
    LearnerSummary: {
      keyFields: ["id"],
    },

    // Discussion post normalization
    DiscussionPost: {
      keyFields: ["id"],
    },

    // Discussion comment normalization
    DiscussionComment: {
      keyFields: ["id"],
    },

    Query: {
      fields: {
        // Existing global discussion feed
        posts: {
          keyArgs: false,
          merge: mergePostPages,
          read: readPostPage,
        },

        // Existing course-specific discussion feed
        coursePosts: {
          keyArgs: ["courseId"],
          merge: mergePostPages,
          read: readPostPage,
        },

        // Phase 12: Personalized feeds
        personalizedFeed: pagePagination(["type"]),

        // Phase 12: Learner discovery
        discoverLearners: pagePagination(["search"]),

        // Phase 12: Followers list
        followers: pagePagination(["learnerId"]),

        // Phase 12: Following list
        following: pagePagination(["learnerId"]),
      },
    },
  },
});

// Apollo Client configuration
const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache,
});

export default apolloClient;
