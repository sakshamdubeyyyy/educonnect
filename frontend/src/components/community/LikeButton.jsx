import { useMutation } from "@apollo/client/react";
import { Heart } from "lucide-react";
import toast from "react-hot-toast";
import { LIKE_POST, UNLIKE_POST } from "../../graphql/mutations/like.mutations";

export default function LikeButton({ post }) {
  const [likePost, { loading: liking }] = useMutation(LIKE_POST);

  const [unlikePost, { loading: unliking }] = useMutation(UNLIKE_POST);

  const loading = liking || unliking;

  async function handleLike() {
    if (loading) return;

    const wasLiked = post.isLiked;

    const mutation = wasLiked ? unlikePost : likePost;

    const mutationName = wasLiked ? "unlikePost" : "likePost";

    try {
      await mutation({
        variables: {
          postId: post.id,
        },

        optimisticResponse: {
          [mutationName]: {
            __typename: "PostLikePayload",
            postId: post.id,

            likeCount: Math.max(0, post.likeCount + (wasLiked ? -1 : 1)),

            isLiked: !wasLiked,
          },
        },

        update(cache, { data }) {
          const result = data?.[mutationName];

          if (!result) return;

          cache.modify({
            id: cache.identify({
              __typename: "DiscussionPost",
              id: post.id,
            }),

            fields: {
              likeCount() {
                return result.likeCount;
              },

              isLiked() {
                return result.isLiked;
              },
            },
          });
        },
      });
    } catch (error) {
      toast.error(error.message || "Unable to update like");
    }
  }

  return (
    <button
      type="button"
      onClick={handleLike}
      disabled={loading}
      aria-pressed={post.isLiked}
      aria-label={post.isLiked ? "Unlike post" : "Like post"}
      className={`
        flex items-center gap-2
        rounded-lg px-3 py-2
        transition-colors
        ${post.isLiked ? "text-red-500" : "text-gray-500 hover:text-red-500"}
      `}
    >
      <Heart size={20} fill={post.isLiked ? "currentColor" : "none"} />

      <span>{post.likeCount}</span>
    </button>
  );
}
