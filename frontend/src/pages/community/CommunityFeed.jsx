import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Plus } from "lucide-react";
import { GET_PERSONALIZED_FEED } from "../../graphql/queries/feed.queries";
import FeedTabs from "../../components/community/FeedTabs";
import PostList from "../../components/community/PostList";

const PAGE_SIZE = 10;

export default function CommunityFeed() {
  const [activeTab, setActiveTab] = useState("ALL");
  const { data, loading, error, fetchMore, networkStatus, refetch } = useQuery(
    GET_PERSONALIZED_FEED,
    {
      variables: {
        type: activeTab,
        offset: 0,
        limit: PAGE_SIZE,
      },
      notifyOnNetworkStatusChange: true,
      fetchPolicy: "cache-and-network",
    },
  );

  const posts = data?.personalizedFeed?.items ?? [];
  const hasMore = data?.personalizedFeed?.hasMore ?? false;
  const loadingMore = networkStatus === 3;

  async function handleLoadMore() {
    if (!hasMore || loadingMore || loading) {
      return;
    }

    try {
      await fetchMore({
        variables: {
          type: activeTab,
          offset: posts.length,
          limit: PAGE_SIZE,
        },
      });
    } catch (error) {
      console.error("Failed to load more posts", error);
    }
  }

  function handleTabChange(tab) {
    setActiveTab(tab);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-5">
      {/* Community header */}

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

      {/* Personalized feed tabs */}

      <FeedTabs activeTab={activeTab} onChange={handleTabChange} />

      {/* Loading state */}

      {loading && posts.length === 0 && <p>Loading discussions...</p>}

      {/* Error state */}

      {error && (
        <div className="space-y-2">
          <p className="text-red-500">{error.message}</p>

          <button
            onClick={() => refetch()}
            className="rounded-lg border px-4 py-2"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty feed state */}

      {!loading && !error && posts.length === 0 && (
        <div className="space-y-3 rounded-xl border p-8 text-center">
          <h2 className="font-semibold">No posts available</h2>

          {activeTab === "FOLLOWING" ? (
            <>
              <p className="text-sm opacity-70">
                Follow other learners to see their discussions in your
                personalized feed.
              </p>

              <Link
                to="/community/discover"
                className="inline-block text-sm font-medium"
                style={{
                  color: "var(--lms-primary)",
                }}
              >
                Discover learners to follow
              </Link>
            </>
          ) : activeTab === "MY_COURSES" ? (
            <>
              <p className="text-sm opacity-70">
                Discussions from your enrolled courses will appear here.
              </p>

              <Link
                to="/courses"
                className="inline-block text-sm font-medium"
                style={{
                  color: "var(--lms-primary)",
                }}
              >
                Explore courses
              </Link>
            </>
          ) : activeTab === "TRENDING" ? (
            <p className="text-sm opacity-70">
              There are no trending discussions at the moment.
            </p>
          ) : (
            <p className="text-sm opacity-70">
              Be the first to start a discussion.
            </p>
          )}
        </div>
      )}

      {/* Existing post list */}

      {posts.length > 0 && <PostList posts={posts} />}

      {/* Pagination */}

      {hasMore && (
        <div className="flex justify-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore || loading}
            className="rounded-lg border px-5 py-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingMore ? "Loading..." : "Load More Posts"}
          </button>
        </div>
      )}
    </div>
  );
}
