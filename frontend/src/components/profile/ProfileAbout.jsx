export default function ProfileAbout({ profile }) {
  const links = [
    {
      label: "Website",
      url: profile.website,
    },
    {
      label: "GitHub",
      url: profile.githubUrl,
    },
    {
      label: "LinkedIn",
      url: profile.linkedinUrl,
    },
  ];

  return (
    <section className="space-y-6 rounded-xl border border-[var(--lms-border)] p-6">
      <div>
        <h2 className="text-lg font-semibold">About</h2>

        <p className="mt-3 whitespace-pre-wrap break-words opacity-80">
          {profile.bio || "No introduction added yet."}
        </p>
      </div>

      <div>
        <h2 className="text-lg font-semibold">Learning Interests</h2>

        <div className="mt-3 flex flex-wrap gap-2">
          {profile.interests.length ? (
            profile.interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full bg-teal-500/10 px-3 py-1 text-sm"
              >
                {interest}
              </span>
            ))
          ) : (
            <p className="text-sm opacity-60">No interests added yet.</p>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold">Social Links</h2>

        <div className="mt-3 flex flex-wrap gap-4">
          {links
            .filter((link) => link.url)
            .map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-600 hover:underline"
              >
                {link.label}
              </a>
            ))}

          {!links.some((link) => link.url) && (
            <p className="text-sm opacity-60">No social links added.</p>
          )}
        </div>
      </div>
    </section>
  );
}
