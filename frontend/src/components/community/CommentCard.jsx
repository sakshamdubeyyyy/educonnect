import { useState } from "react";
import { MessageCircle, Pencil, Trash2 } from "lucide-react";
import CommentForm from "./CommentForm";

export default function CommentCard({
  comment,
  currentUser,
  onReply,
  onEdit,
  onDelete,
  loading,
  isReply = false,
}) {
  const [showReply, setShowReply] = useState(false);

  const [isEditing, setIsEditing] = useState(false);

  const isOwner = currentUser?.id === comment.authorId;

  const canDelete = isOwner || currentUser?.role === "ADMIN";

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <div
          className="
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-full bg-indigo-100
            font-semibold text-indigo-600
          "
        >
          {comment.author?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{comment.author?.name}</span>

            <span className="text-xs opacity-60">
              {new Date(comment.createdAt).toLocaleString()}
            </span>
          </div>

          {isEditing ? (
            <CommentForm
              initialValue={comment.content}
              buttonLabel="Save changes"
              loading={loading}
              onSubmit={async (content) => {
                await onEdit(comment.id, content);

                setIsEditing(false);
              }}
            />
          ) : (
            <p className="mt-2 whitespace-pre-wrap break-words text-sm">
              {comment.content}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-4 text-sm opacity-80">
            {!isReply && (
              <button
                type="button"
                onClick={() => setShowReply(!showReply)}
                className="flex items-center gap-1"
              >
                <MessageCircle size={15} />
                Reply
              </button>
            )}

            {isOwner && (
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center gap-1"
              >
                <Pencil size={15} />
                {isEditing ? "Cancel" : "Edit"}
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                disabled={loading}
                onClick={() => onDelete(comment.id)}
                className="flex items-center gap-1 text-red-500"
              >
                <Trash2 size={15} />
                Delete
              </button>
            )}
          </div>

          {showReply && (
            <div className="mt-4">
              <CommentForm
                placeholder="Write a reply..."
                buttonLabel="Reply"
                loading={loading}
                onSubmit={async (content) => {
                  await onReply(comment.id, content);

                  setShowReply(false);
                }}
              />
            </div>
          )}

          {!isReply && comment.replies?.length > 0 && (
            <div className="mt-4 space-y-4 border-l pl-4">
              {comment.replies.map((reply) => (
                <CommentCard
                  key={reply.id}
                  comment={reply}
                  currentUser={currentUser}
                  onReply={onReply}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  loading={loading}
                  isReply
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
