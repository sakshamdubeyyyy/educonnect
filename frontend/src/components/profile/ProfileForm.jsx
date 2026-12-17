import { useState } from "react";
import { Link } from "react-router-dom";

const inputClass =
  "w-full rounded-lg border border-[var(--lms-border)] bg-transparent px-4 py-3";

const fields = [
  {
    name: "headline",
    label: "Headline",
    maxLength: 120,
    type: "text",
  },
  {
    name: "location",
    label: "Location",
    maxLength: 100,
    type: "text",
  },
  {
    name: "avatarUrl",
    label: "Profile Picture URL",
    type: "url",
    maxLength: 500,
  },
  {
    name: "website",
    label: "Website",
    type: "url",
    maxLength: 500,
  },
  {
    name: "githubUrl",
    label: "GitHub URL",
    type: "url",
    maxLength: 500,
  },
  {
    name: "linkedinUrl",
    label: "LinkedIn URL",
    type: "url",
    maxLength: 500,
  },
];

export default function ProfileForm({ profile, onSubmit, saving, error }) {
  const [form, setForm] = useState({
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    location: profile.location ?? "",
    avatarUrl: profile.avatarUrl ?? "",
    website: profile.website ?? "",
    githubUrl: profile.githubUrl ?? "",
    linkedinUrl: profile.linkedinUrl ?? "",
    interests: profile.interests ?? [],
  });

  const [interest, setInterest] = useState("");

  const [formError, setFormError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function addInterest() {
    const value = interest.trim();

    setFormError("");

    if (!value) return;

    if (value.length > 40) {
      setFormError("An interest cannot exceed 40 characters.");
      return;
    }

    if (form.interests.length >= 10) {
      setFormError("A maximum of 10 interests is allowed.");
      return;
    }

    const exists = form.interests.some(
      (item) => item.toLowerCase() === value.toLowerCase(),
    );

    if (exists) {
      setFormError("This interest already exists.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      interests: [...previous.interests, value],
    }));

    setInterest("");
  }

  function removeInterest(value) {
    setForm((previous) => ({
      ...previous,
      interests: previous.interests.filter((item) => item !== value),
    }));

    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    if (interest.trim()) {
      setFormError("Add or clear the pending interest before saving.");
      return;
    }

    setFormError("");

    await onSubmit(form);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-[var(--lms-border)] p-6"
    >
      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name} className="mb-2 block font-medium">
            {field.label}
          </label>

          <input
            id={field.name}
            name={field.name}
            type={field.type}
            value={form[field.name]}
            maxLength={field.maxLength}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      ))}

      <div>
        <label htmlFor="bio" className="mb-2 block font-medium">
          Bio
        </label>

        <textarea
          id="bio"
          name="bio"
          value={form.bio}
          onChange={handleChange}
          maxLength={1000}
          rows={5}
          className={inputClass}
        />

        <p className="text-right text-xs opacity-60">{form.bio.length}/1000</p>
      </div>

      <div>
        <label htmlFor="interest" className="mb-2 block font-medium">
          Learning Interests
        </label>

        <div className="flex gap-2">
          <input
            id="interest"
            value={interest}
            onChange={(event) => setInterest(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addInterest();
              }
            }}
            maxLength={40}
            placeholder="Add an interest"
            className={inputClass}
          />

          <button
            type="button"
            onClick={addInterest}
            className="rounded-lg bg-teal-700 px-4 text-white"
          >
            Add
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {form.interests.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => removeInterest(item)}
              aria-label={`Remove ${item}`}
              className="rounded-full bg-teal-500/10 px-3 py-1"
            >
              {item} ×
            </button>
          ))}
        </div>

        <p className="mt-2 text-xs opacity-60">
          {form.interests.length}/10 interests
        </p>
      </div>

      {(formError || error) && (
        <p role="alert" className="text-sm text-red-500">
          {formError || error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Link
          to="/profile"
          className="rounded-lg border border-[var(--lms-border)] px-5 py-3"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-teal-700 px-5 py-3 text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
