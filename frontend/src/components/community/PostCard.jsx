import { Link } from "react-router-dom";
import { MessageCircle, Pencil, Trash2, ArrowUpRight } from "lucide-react";
import useDeletePost from "../../hooks/useDeletePost";
import LikeButton from "./LikeButton";

export default function PostCard({ post, expanded = false, onDeleted }) {
  const { removePost, deleting } = useDeletePost();

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?",
    );

    if (!confirmed) return;

    const success = await removePost(post.id);

    if (success) {
      onDeleted?.();
    }
  }

  const initials =
    post.author?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "U";

  const postPath = `/community/posts/${post.id}`;

  return (
    <article
      className="rounded-xl border p-5 space-y-4"
      style={{
        backgroundColor: "var(--lms-card)",
        borderColor: "var(--lms-border)",
      }}
    >
      {/* Post author and ownership actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Author avatar */}
          <div
            className="h-11 w-11 rounded-full flex items-center justify-center font-semibold"
            style={{
              backgroundColor: "var(--lms-primary)",
              color: "var(--lms-primary-foreground)",
            }}
          >
            {initials}
          </div>

          {/* Author information */}
          <div>
            <p className="font-semibold">
              {post.author?.name || "Unknown user"}
            </p>

            <p className="text-xs opacity-60">
              {new Date(post.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Edit and delete actions */}
        {post.isOwner && (
          <div className="flex items-center gap-3">
            <Link
              to={`${postPath}/edit`}
              aria-label="Edit post"
              className="transition-opacity hover:opacity-70"
            >
              <Pencil size={17} />
            </Link>

            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete post"
              className="text-red-500 transition-opacity hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={17} />
            </button>
          </div>
        )}
      </div>

      {/* Associated course */}
      {post.course && (
        <p className="text-xs opacity-70">Course: {post.course.title}</p>
      )}

      {/* Post title and content */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">
          <Link to={postPath} className="hover:underline">
            {post.title}
          </Link>
        </h2>

        <p
          className={`whitespace-pre-wrap break-words text-sm leading-relaxed opacity-80 ${
            expanded ? "" : "line-clamp-3"
          }`}
        >
          {post.content}
        </p>
      </div>

      {/* Post interactions */}
      <div
        className="flex flex-wrap items-center gap-4 border-t pt-4 text-sm"
        style={{
          borderColor: "var(--lms-border)",
        }}
      >
        {/* Interactive like/unlike button */}
        <LikeButton post={post} />

        {/* Navigate to post comments */}
        <Link
          to={postPath}
          className="flex items-center gap-2 text-sm opacity-70 transition-opacity hover:opacity-100"
          aria-label={`View ${post.commentCount} comments`}
        >
          <MessageCircle size={20} />

          <span>
            {post.commentCount}{" "}
            {post.commentCount === 1 ? "Comment" : "Comments"}
          </span>
        </Link>

        {/* View full discussion */}
        {!expanded && (
          <Link
            to={postPath}
            className="ml-auto flex items-center gap-1 transition-opacity hover:opacity-70"
          >
            View Post
            <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
    </article>
  );
}
