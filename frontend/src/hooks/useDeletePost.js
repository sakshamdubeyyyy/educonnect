import { useMutation } from "@apollo/client/react";
import toast from "react-hot-toast";
import { DELETE_POST } from "../graphql/mutations/post.mutations";

export default function useDeletePost() {
  const [deletePost, { loading }] = useMutation(DELETE_POST, {
    update(cache, { data }) {
      const id = data?.deletePost?.id;

      if (!id) return;

      cache.evict({
        id: cache.identify({
          __typename: "DiscussionPost",
          id,
        }),
      });

      cache.gc();
    },
  });

  async function removePost(id) {
    try {
      await deletePost({
        variables: { id },
      });

      toast.success("Post deleted successfully");

      return true;
    } catch (error) {
      toast.error(error.message);

      return false;
    }
  }

  return {
    removePost,
    deleting: loading,
  };
}
