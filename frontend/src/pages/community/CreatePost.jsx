import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@apollo/client/react";
import toast from "react-hot-toast";
import PostForm from "../../components/community/PostForm";
import { CREATE_POST } from "../../graphql/mutations/post.mutations";

export default function CreatePost() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const courseId = searchParams.get("courseId");

  const [createPost, { loading }] = useMutation(CREATE_POST, {
    update(cache) {
      if (courseId) {
        cache.evict({
          id: "ROOT_QUERY",
          fieldName: "coursePosts",
          args: { courseId },
        });
      } else {
        cache.evict({
          id: "ROOT_QUERY",
          fieldName: "posts",
        });
      }

      cache.gc();
    },
  });

  async function handleSubmit(values) {
    const { data } = await createPost({
      variables: {
        input: {
          ...values,
          courseId: courseId || null,
        },
      },
    });

    toast.success("Post published successfully");

    navigate(`/community/posts/${data.createPost.id}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Post</h1>

        <p className="text-sm opacity-70">
          {courseId
            ? "Start a course discussion"
            : "Start a community discussion"}
        </p>
      </div>

      <PostForm
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
        loading={loading}
      />
    </div>
  );
}
