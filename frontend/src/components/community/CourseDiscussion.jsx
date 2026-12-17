import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Plus } from "lucide-react";
import PostList from "./PostList";
import { GET_COURSE_POSTS } from "../../graphql/queries/post.queries";

export default function CourseDiscussion({ courseId }) {
  const { data, loading, error, fetchMore, networkStatus } = useQuery(
    GET_COURSE_POSTS,
    {
      variables: {
        courseId,
        first: 10,
        after: null,
      },
      skip: !courseId,
      notifyOnNetworkStatusChange: true,
      fetchPolicy: "cache-and-network",
    },
  );

  const posts = data?.coursePosts?.nodes ?? [];
  const pageInfo = data?.coursePosts?.pageInfo;

  const loadingMore = networkStatus === 3;

  async function handleLoadMore() {
    if (!pageInfo?.hasNextPage || loadingMore) {
      return;
    }

    try {
      await fetchMore({
        variables: {
          courseId,
          first: 10,
          after: pageInfo.endCursor,
        },
      });
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Course Discussions</h2>

          <p className="text-sm opacity-60">
            Ask questions and discuss course topics.
          </p>
        </div>

        <Link
          to={`/community/posts/create?courseId=${encodeURIComponent(courseId)}`}
          className="flex items-center gap-2 rounded-lg border px-4 py-2"
        >
          <Plus size={17} />
          New Post
        </Link>
      </div>

      {loading && !data && <p>Loading discussions...</p>}

      {error && <p className="text-red-500">{error.message}</p>}

      {data && (
        <PostList
          posts={posts}
          emptyMessage="Be the first to start a course discussion."
        />
      )}

      {pageInfo?.hasNextPage && (
        <button
          onClick={handleLoadMore}
          disabled={loadingMore}
          className="mx-auto block rounded-lg border px-4 py-2"
        >
          {loadingMore ? "Loading..." : "Load More Posts"}
        </button>
      )}
    </section>
  );
}
