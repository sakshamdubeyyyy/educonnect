import { Link } from "react-router-dom";

export default function ProfileStats({ stats, userId }) {
  const items = [
    {
      label: "Followers",
      value: stats.followers,
      to: userId ? `/learners/${userId}/followers` : null,
    },
    {
      label: "Following",
      value: stats.following,
      to: userId ? `/learners/${userId}/following` : null,
    },
    {
      label: "Posts",
      value: stats.posts,
    },
    {
      label: "Enrolled Courses",
      value: stats.enrolledCourses,
    },
    {
      label: "Completed Courses",
      value: stats.completedCourses,
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      {items.map((item) =>
        item.to ? (
          <Link
            key={item.label}
            to={item.to}
            className="rounded-xl border border-[var(--lms-border)] p-5 transition-colors hover:border-[var(--lms-primary)]"
          >
            <p className="text-sm opacity-70">{item.label}</p>

            <p className="mt-2 text-3xl font-bold">{item.value}</p>
          </Link>
        ) : (
          <div
            key={item.label}
            className="rounded-xl border border-[var(--lms-border)] p-5"
          >
            <p className="text-sm opacity-70">{item.label}</p>

            <p className="mt-2 text-3xl font-bold">{item.value}</p>
          </div>
        ),
      )}
    </section>
  );
}
