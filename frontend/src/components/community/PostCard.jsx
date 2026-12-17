import { Link } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Pencil,
  Trash2,
  ArrowUpRight,
} from "lucide-react";
import useDeletePost from "../../hooks/useDeletePost";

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

  const initials = post.author.name
    .split(" ")
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <article
      className="rounded-xl border p-5 space-y-4"
      style={{
        backgroundColor: "var(--lms-card)",
        borderColor: "var(--lms-border)",
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="h-11 w-11 rounded-full flex items-center justify-center font-semibold"
            style={{
              backgroundColor: "var(--lms-primary)",
              color: "var(--lms-primary-foreground)",
            }}
          >
            {initials}
          </div>

          <div>
            <p className="font-semibold">{post.author.name}</p>

            <p className="text-xs opacity-60">
              {new Date(post.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {post.isOwner && (
          <div className="flex items-center gap-3">
            <Link
              to={`/community/posts/${post.id}/edit`}
              aria-label="Edit post"
            >
              <Pencil size={17} />
            </Link>

            <button
              onClick={handleDelete}
              disabled={deleting}
              aria-label="Delete post"
              className="text-red-500"
            >
              <Trash2 size={17} />
            </button>
          </div>
        )}
      </div>

      {post.course && (
        <p className="text-xs opacity-70">Course: {post.course.title}</p>
      )}

      <div className="space-y-2">
        <Link to={`/community/posts/${post.id}`}>
          <h2 className="text-lg font-semibold">{post.title}</h2>
        </Link>

        <p
          className={`whitespace-pre-wrap break-words text-sm leading-relaxed opacity-80 ${
            expanded ? "" : "line-clamp-3"
          }`}
        >
          {post.content}
        </p>
      </div>

      <div className="flex items-center gap-5 border-t pt-4 text-sm">
        <span className="flex items-center gap-2">
          <Heart size={17} />
          {post.likeCount} Likes
        </span>

        <span className="flex items-center gap-2">
          <MessageCircle size={17} />
          {post.commentCount} Comments
        </span>

        {!expanded && (
          <Link
            to={`/community/posts/${post.id}`}
            className="ml-auto flex items-center gap-1"
          >
            View Post
            <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
    </article>
  );
}
