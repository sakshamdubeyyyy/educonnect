import { useState } from "react";

export default function PostForm({
  initialValues = {},
  onSubmit,
  onCancel,
  loading = false,
  submitLabel = "Publish Post",
}) {
  const [title, setTitle] = useState(initialValues.title ?? "");
  const [content, setContent] = useState(initialValues.content ?? "");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (title.trim().length < 3) {
      setError("Title must contain at least 3 characters");
      return;
    }

    if (content.trim().length < 10) {
      setError("Content must contain at least 10 characters");
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
      });
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border p-6 space-y-5">
      <div className="space-y-2">
        <label htmlFor="post-title" className="font-medium">
          Title
        </label>

        <input
          id="post-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={150}
          placeholder="Give your discussion a title"
          className="w-full rounded-lg border bg-transparent p-3"
          required
        />

        <p className="text-right text-xs opacity-60">{title.length}/150</p>
      </div>

      <div className="space-y-2">
        <label htmlFor="post-content" className="font-medium">
          Content
        </label>

        <textarea
          id="post-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={5000}
          placeholder="Share your thoughts or ask a question..."
          rows={10}
          className="w-full rounded-lg border bg-transparent p-3"
          required
        />

        <p className="text-right text-xs opacity-60">{content.length}/5000</p>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border px-4 py-2"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg px-4 py-2 disabled:opacity-50"
          style={{
            backgroundColor: "var(--lms-primary)",
            color: "var(--lms-primary-foreground)",
          }}
        >
          {loading ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
