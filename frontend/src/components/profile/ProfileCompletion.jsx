import { Link } from "react-router-dom";

export default function ProfileCompletion({ completion }) {
  return (
    <section className="rounded-xl border border-[var(--lms-border)] p-6">
      <div className="flex justify-between">
        <h2 className="font-semibold">Profile Completion</h2>

        <span className="font-bold">{completion}%</span>
      </div>

      <div
        role="progressbar"
        aria-label="Profile completion"
        aria-valuenow={completion}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-4 h-2 overflow-hidden rounded-full bg-gray-500/20"
      >
        <div
          className="h-full rounded-full bg-teal-600 transition-all"
          style={{
            width: `${completion}%`,
          }}
        />
      </div>

      {completion < 100 ? (
        <Link
          to="/profile/edit"
          className="mt-4 inline-block text-sm text-teal-600"
        >
          Complete your profile
        </Link>
      ) : (
        <p className="mt-4 text-sm text-teal-600">Your profile is complete!</p>
      )}
    </section>
  );
}
