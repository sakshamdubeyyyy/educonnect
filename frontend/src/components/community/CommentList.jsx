import CommentCard from "./CommentCard";

export default function CommentList({
  comments = [],
  currentUser,
  onReply,
  onEdit,
  onDelete,
  loading,
}) {
  if (!comments.length) {
    return (
      <div className="rounded-xl border p-8 text-center">
        <h3 className="font-medium">No comments yet</h3>

        <p className="mt-2 text-sm opacity-60">
          Be the first to join the discussion.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y">
      {comments.map((comment) => (
        <div key={comment.id} className="py-5">
          <CommentCard
            comment={comment}
            currentUser={currentUser}
            onReply={onReply}
            onEdit={onEdit}
            onDelete={onDelete}
            loading={loading}
          />
        </div>
      ))}
    </div>
  );
}
