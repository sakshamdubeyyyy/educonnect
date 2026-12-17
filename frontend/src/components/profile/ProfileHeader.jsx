import { Link } from "react-router-dom";

export default function ProfileHeader({ profile, isOwnProfile = false }) {
  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--lms-border)]">
      <div className="h-32 bg-gradient-to-r from-teal-800 to-emerald-600" />

      <div className="p-6">
        <div className="flex flex-wrap items-center gap-4">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="h-24 w-24 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-teal-100 text-3xl font-bold text-teal-800">
              {initials}
            </div>
          )}

          <div className="flex-1">
            <h1 className="text-2xl font-bold">{profile.name}</h1>

            <p className="opacity-70">
              {profile.headline || "EduConnect Learner"}
            </p>

            {profile.location && (
              <p className="mt-2 text-sm opacity-70">{profile.location}</p>
            )}
          </div>

          {isOwnProfile && (
            <Link
              to="/profile/edit"
              className="rounded-lg bg-teal-700 px-4 py-2 text-white"
            >
              Edit Profile
            </Link>
          )}
        </div>

        <p className="mt-4 text-sm opacity-60">
          Member since{" "}
          {new Date(profile.joinedAt).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>
    </section>
  );
}
