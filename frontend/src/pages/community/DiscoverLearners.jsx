import { useState, useEffect } from "react";
import { useQuery } from "@apollo/client/react";
import LearnerCard from "../../components/community/LearnerCard";
import { DISCOVER_LEARNERS } from "../../graphql/queries/follow.queries";

const PAGE_SIZE = 10;

export default function DiscoverLearners() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const { data, loading, error, fetchMore, networkStatus } = useQuery(
    DISCOVER_LEARNERS,
    {
      variables: {
        search: debouncedSearch,
        offset: 0,
        limit: PAGE_SIZE,
      },
      notifyOnNetworkStatusChange: true,
    },
  );

  const learners = data?.discoverLearners?.items ?? [];

  const hasMore = data?.discoverLearners?.hasMore ?? false;

  if (error) {
    return <p>{error.message}</p>;
  }

  return (
    <div className="space-y-6 p-5">
      <h1 className="text-2xl font-bold">Discover Learners</h1>

      <p className="text-gray-500">Connect with other learners.</p>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search learners..."
        className="w-full rounded-lg border p-3"
      />

      {loading && learners.length === 0 && <p>Loading learners...</p>}

      {!loading && learners.length === 0 && <p>No learners found.</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {learners.map((learner) => (
          <LearnerCard key={learner.id} learner={learner} />
        ))}
      </div>

      {hasMore && (
        <button
          disabled={networkStatus === 3}
          onClick={() =>
            fetchMore({
              variables: {
                offset: learners.length,
              },
            })
          }
          className="rounded-lg border px-4 py-2"
        >
          {networkStatus === 3 ? "Loading..." : "Load More"}
        </button>
      )}
    </div>
  );
}
