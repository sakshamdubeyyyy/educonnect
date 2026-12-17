import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { ArrowLeft } from "lucide-react";
import PostCard from "../../components/community/PostCard";
import { GET_POST } from "../../graphql/queries/post.queries";

export default function PostDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();

  const { data, loading, error } = useQuery(GET_POST, {
    variables: {
      id: postId,
    },
  });

  if (loading) {
    return <p>Loading discussion...</p>;
  }

  if (error) {
    return <p>{error.message}</p>;
  }

  const post = data?.post;

  if (!post) {
    return <p>Post not found.</p>;
  }

  const backPath = post.courseId
    ? `/learn/${post.courseId}?tab=discussion`
    : "/community";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to={backPath} className="flex items-center gap-2 text-sm">
        <ArrowLeft size={16} />
        Back to discussions
      </Link>

      <PostCard post={post} expanded onDeleted={() => navigate(backPath)} />

      <section className="rounded-xl border p-5">
        <h2 className="text-lg font-semibold">
          Comments ({post.commentCount})
        </h2>

        <p className="mt-3 text-sm opacity-60">
          Comment functionality will be added in a subsequent phase.
        </p>
      </section>
    </div>
  );
}
