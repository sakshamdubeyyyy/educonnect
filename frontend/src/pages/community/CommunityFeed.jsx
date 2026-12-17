import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Plus } from "lucide-react";
import { GET_POSTS } from "../../graphql/queries/post.queries";
import PostList from "../../components/community/PostList";

const PAGE_SIZE = 10;

export default function CommunityFeed() {
  const { data, loading, error, fetchMore, networkStatus, refetch } = useQuery(
    GET_POSTS,
    {
      variables: {
        first: PAGE_SIZE,
        after: null,
      },
      notifyOnNetworkStatusChange: true,
      fetchPolicy: "cache-and-network",
    },
  );

  const posts = data?.posts?.nodes ?? [];
  const pageInfo = data?.posts?.pageInfo;

  const loadingMore = networkStatus === 3;

  async function handleLoadMore() {
    if (!pageInfo?.hasNextPage || loadingMore) {
      return;
    }

    try {
      await fetchMore({
        variables: {
          first: PAGE_SIZE,
          after: pageInfo.endCursor,
        },
      });
    } catch (error) {
      console.error("Failed to load more posts", error);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Community</h1>

          <p className="text-sm opacity-70">
            Connect, discuss and learn together.
          </p>
        </div>

        <Link
          to="/community/posts/create"
          className="flex items-center gap-2 rounded-lg px-4 py-2"
          style={{
            backgroundColor: "var(--lms-primary)",
            color: "var(--lms-primary-foreground)",
          }}
        >
          <Plus size={18} />
          Create Post
        </Link>
      </div>

      {loading && !data && <p>Loading discussions...</p>}

      {error && (
        <div className="space-y-2">
          <p className="text-red-500">{error.message}</p>

          <button onClick={() => refetch()}>Try again</button>
        </div>
      )}

      {data && <PostList posts={posts} />}

      {pageInfo?.hasNextPage && (
        <div className="flex justify-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="rounded-lg border px-5 py-2"
          >
            {loadingMore ? "Loading..." : "Load More Posts"}
          </button>
        </div>
      )}
    </div>
  );
}
