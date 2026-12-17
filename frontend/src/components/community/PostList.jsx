import PostCard from "./PostCard";

export default function PostList({
  posts = [],
  emptyMessage = "No discussions yet. Start a conversation!",
}) {
  if (!posts.length) {
    return (
      <div className="rounded-xl border p-10 text-center">
        <h3 className="font-semibold">No posts found</h3>

        <p className="mt-2 text-sm opacity-60">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
