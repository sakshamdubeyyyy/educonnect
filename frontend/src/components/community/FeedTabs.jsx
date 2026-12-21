const tabs = [
  {
    label: "All Posts",
    value: "ALL",
  },
  {
    label: "Following",
    value: "FOLLOWING",
  },
  {
    label: "My Courses",
    value: "MY_COURSES",
  },
  {
    label: "Trending",
    value: "TRENDING",
  },
];

export default function FeedTabs({ activeTab, onChange }) {
  return (
    <div
      className="flex gap-2 overflow-x-auto
      border-b"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          className={`whitespace-nowrap
            border-b-2 px-4 py-3 text-sm
            font-medium transition
            ${
              activeTab === tab.value
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500"
            }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
