import { useState, useContext } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { COMMENT_FRAGMENT } from "../../graphql/fragments/comment.fragments";
import PostCard from "../../components/community/PostCard";
import CommentForm from "../../components/community/CommentForm";
import CommentList from "../../components/community/CommentList";
import { GET_POST } from "../../graphql/queries/post.queries";
import { GET_POST_COMMENTS } from "../../graphql/queries/comment.queries";
import {
  CREATE_COMMENT,
  UPDATE_COMMENT,
  DELETE_COMMENT,
} from "../../graphql/mutations/comment.mutations";
import { AuthContext } from "../../context/AuthContext";

export default function PostDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [page, setPage] = useState(1);

  const validId = typeof postId === "string" && postId.trim().length > 0;

  // Fetch discussion post
  const {
    data: postData,
    loading: postLoading,
    error: postError,
    refetch: refetchPost,
  } = useQuery(GET_POST, {
    variables: {
      id: postId,
    },
    skip: !validId,
  });

  // Fetch paginated comments
  const {
    data: commentData,
    loading: commentsLoading,
    error: commentsError,
    refetch: refetchComments,
  } = useQuery(GET_POST_COMMENTS, {
    variables: {
      postId,
      page,
      limit: 10,
    },
    skip: !validId,
  });

  const post = postData?.post;
  const commentConnection = commentData?.postComments;
  const comments = commentConnection?.comments || [];

  // Comment mutations
  const [createComment, { loading: creating }] = useMutation(CREATE_COMMENT);

  const [updateComment, { loading: updating }] = useMutation(UPDATE_COMMENT);

  const [deleteComment, { loading: deleting }] = useMutation(DELETE_COMMENT);

  const mutationLoading = creating || updating || deleting;

  // Create comment with optimistic cache update
  async function handleCreateComment(content, parentId = null) {
    if (!user?.id) {
      const error = new Error("You must be logged in to comment.");

      toast.error(error.message);

      throw error;
    }

    const temporaryId = `temp-${crypto.randomUUID()}`;
    const timestamp = new Date().toISOString();

    try {
      await createComment({
        variables: {
          input: {
            postId,
            content,
            parentId,
          },
        },

        // Immediately display the comment before the server responds
        optimisticResponse: {
          createComment: {
            __typename: "DiscussionComment",

            id: temporaryId,
            content,
            postId,
            parentId,
            authorId: user.id,

            createdAt: timestamp,
            updatedAt: timestamp,

            author: {
              __typename: "User",
              id: user.id,
              name: user.name,
            },

            replies: [],
          },
        },

        // Update Apollo's normalized cache
        update(cache, { data }) {
          const newComment = data?.createComment;

          if (!newComment) return;

          // Increment the post's comment count
          cache.modify({
            id: cache.identify({
              __typename: "DiscussionPost",
              id: postId,
            }),

            fields: {
              commentCount(existing = 0) {
                return existing + 1;
              },
            },
          });

          // Handle replies to existing comments
          if (parentId !== null) {
            const replyRef = cache.writeFragment({
              data: newComment,
              fragment: COMMENT_FRAGMENT,
            });

            if (!replyRef) return;

            cache.modify({
              id: cache.identify({
                __typename: "DiscussionComment",
                id: parentId,
              }),

              fields: {
                replies(existing = [], { readField }) {
                  const exists = existing.some(
                    (ref) => readField("id", ref) === newComment.id,
                  );

                  return exists ? existing : [...existing, replyRef];
                },
              },
            });

            return;
          }

          // New top-level comments belong on the first page
          if (page !== 1) return;

          cache.updateQuery(
            {
              query: GET_POST_COMMENTS,

              variables: {
                postId,
                page: 1,
                limit: 10,
              },
            },

            (existing) => {
              if (!existing?.postComments) {
                return existing;
              }

              const connection = existing.postComments;

              // Prevent duplicate comments
              const alreadyExists = connection.comments.some(
                (comment) => comment.id === newComment.id,
              );

              if (alreadyExists) {
                return existing;
              }

              const totalCount = connection.totalCount + 1;

              return {
                ...existing,

                postComments: {
                  ...connection,

                  comments: [newComment, ...connection.comments].slice(0, 10),

                  totalCount,

                  totalPages: Math.ceil(totalCount / 10),

                  hasNextPage: totalCount > 10,
                },
              };
            },
          );
        },
      });
    } catch (error) {
      toast.error(error.message);

      throw error;
    }

    toast.success(parentId ? "Reply added" : "Comment added");

    // Synchronize optimistic data with the database
    if (!parentId && page !== 1) {
      setPage(1);

      await Promise.allSettled([refetchPost(), refetchComments({ page: 1 })]);
    } else {
      await Promise.allSettled([refetchComments(), refetchPost()]);
    }
  }

  // Reply to an existing comment
  async function handleReply(parentId, content) {
    return handleCreateComment(content, parentId);
  }

  // Edit an existing comment
  async function handleEdit(commentId, content) {
    try {
      await updateComment({
        variables: {
          commentId,
          content,
        },
      });

      toast.success("Comment updated");
    } catch (error) {
      toast.error(error.message);

      throw error;
    }
  }

  // Delete a comment and its replies
  async function handleDelete(commentId) {
    const confirmed = window.confirm("Delete this comment and its replies?");

    if (!confirmed) return;

    try {
      await deleteComment({
        variables: {
          commentId,
        },
      });

      toast.success("Comment deleted");
    } catch (error) {
      toast.error(error.message);

      return;
    }

    // Refresh comments and the post's comment count
    const results = await Promise.allSettled([
      refetchComments(),
      refetchPost(),
    ]);

    const refreshed = results[0];

    // Adjust pagination if the last comment on a page was deleted
    if (refreshed.status === "fulfilled") {
      const totalPages = refreshed.value.data?.postComments?.totalPages ?? 1;

      if (page > Math.max(1, totalPages)) {
        setPage(Math.max(1, totalPages));
      }
    }
  }

  // Invalid discussion ID
  if (!validId) {
    return (
      <div className="space-y-3 p-6">
        <p>Invalid discussion ID.</p>

        <Link to="/community" className="flex items-center gap-2 text-sm">
          <ArrowLeft size={16} />
          Back to community
        </Link>
      </div>
    );
  }

  // Post loading state
  if (postLoading) {
    return <p>Loading discussion...</p>;
  }

  // Post error state
  if (postError || !post) {
    return (
      <div className="space-y-3 p-6">
        <p>{postError?.message || "Post not found."}</p>

        <Link to="/community" className="flex items-center gap-2 text-sm">
          <ArrowLeft size={16} />
          Back to community
        </Link>
      </div>
    );
  }

  // Preserve course-specific back navigation
  const backPath = post.courseId
    ? `/learn/${post.courseId}?tab=discussion`
    : "/community";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back navigation */}
      <Link to={backPath} className="flex items-center gap-2 text-sm">
        <ArrowLeft size={16} />
        Back to discussions
      </Link>

      {/* Existing reusable post card */}
      <PostCard post={post} expanded onDeleted={() => navigate(backPath)} />

      {/* Comments section */}
      <section className="space-y-5 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">
          Comments ({post.commentCount})
        </h2>

        {/* Create comment form */}
        <CommentForm loading={mutationLoading} onSubmit={handleCreateComment} />

        {/* Comments loading, error and list */}
        {commentsLoading ? (
          <p className="text-sm opacity-60">Loading comments...</p>
        ) : commentsError ? (
          <div className="space-y-2">
            <p className="text-sm text-red-500">{commentsError.message}</p>

            <button
              type="button"
              onClick={() => refetchComments()}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              Retry
            </button>
          </div>
        ) : (
          <CommentList
            comments={comments}
            currentUser={user}
            onReply={handleReply}
            onEdit={handleEdit}
            onDelete={handleDelete}
            loading={mutationLoading}
          />
        )}

        {/* Comments pagination */}
        {!commentsLoading &&
          !commentsError &&
          commentConnection?.totalPages > 1 && (
            <div className="flex items-center justify-between border-t pt-4">
              <button
                type="button"
                disabled={page === 1 || mutationLoading}
                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm opacity-70">
                Page {page} of {commentConnection.totalPages}
              </span>

              <button
                type="button"
                disabled={!commentConnection.hasNextPage || mutationLoading}
                onClick={() => setPage((previous) => previous + 1)}
                className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
      </section>
    </div>
  );
}
