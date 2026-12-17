import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import toast from "react-hot-toast";
import PostForm from "../../components/community/PostForm";
import { GET_POST } from "../../graphql/queries/post.queries";
import { UPDATE_POST } from "../../graphql/mutations/post.mutations";

export default function EditPost() {
  const { postId } = useParams();
  const navigate = useNavigate();

  const { data, loading, error } = useQuery(GET_POST, {
    variables: {
      id: postId,
    },
  });

  const [updatePost, { loading: saving }] = useMutation(UPDATE_POST);

  if (loading) {
    return <p>Loading post...</p>;
  }

  if (error) {
    return <p>{error.message}</p>;
  }

  const post = data?.post;

  if (!post?.isOwner) {
    return <p>You are not authorized to edit this post.</p>;
  }

  async function handleSubmit(values) {
    await updatePost({
      variables: {
        id: postId,
        input: values,
      },
    });

    toast.success("Post updated successfully");

    navigate(`/community/posts/${postId}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Edit Post</h1>

      <PostForm
        key={post.id}
        initialValues={post}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
        loading={saving}
        submitLabel="Save Changes"
      />
    </div>
  );
}
