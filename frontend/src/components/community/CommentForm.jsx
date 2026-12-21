import { useState } from "react";
import { Send } from "lucide-react";

export default function CommentForm({
  onSubmit,
  loading = false,
  placeholder = "Write a comment...",
  buttonLabel = "Comment",
  initialValue = "",
}) {
  const [content, setContent] = useState(initialValue);

  async function handleSubmit(event) {
    event.preventDefault();

    const value = content.trim();

    if (!value || loading) return;

    try {
      await onSubmit(value);
      setContent("");
    } catch {
      // Keep the draft when submission fails.
      // The parent handles the error message.
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder={placeholder}
        maxLength={2000}
        rows={3}
        className="
          w-full rounded-xl border
          bg-transparent p-3
          outline-none
        "
      />

      <div className="flex items-center justify-between">
        <span className="text-xs opacity-60">{content.length}/2000</span>

        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="
            flex items-center gap-2
            rounded-lg bg-indigo-600
            px-4 py-2 text-white
            disabled:opacity-50
          "
        >
          <Send size={16} />

          {loading ? "Submitting..." : buttonLabel}
        </button>
      </div>
    </form>
  );
}
