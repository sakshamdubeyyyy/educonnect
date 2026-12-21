import { useParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import LearnerCard from "../../components/community/LearnerCard";
import {
  GET_FOLLOWERS,
  GET_FOLLOWING,
} from "../../graphql/queries/follow.queries";

export default function LearnerListPage({ type, currentUserId }) {
  const { learnerId } = useParams();
  const isFollowers = type === "followers";
  const query = isFollowers ? GET_FOLLOWERS : GET_FOLLOWING;
  const { data, loading, error, fetchMore } = useQuery(query, {
    variables: {
      learnerId,
      offset: 0,
      limit: 10,
    },
    notifyOnNetworkStatusChange: true,
  });

  const page = data?.[type];
  const learners = page?.items ?? [];

  if (loading && !data) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>{error.message}</p>;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">
        {isFollowers ? "Followers" : "Following"}
      </h1>

      {learners.length === 0 && <p>No learners to display.</p>}

      {learners.map((learner) => (
        <LearnerCard
          key={learner.id}
          learner={learner}
          currentUserId={currentUserId}
        />
      ))}

      {page?.hasMore && (
        <button
          disabled={loading}
          onClick={() =>
            fetchMore({
              variables: {
                offset: learners.length,
              },
            })
          }
        >
          Load More
        </button>
      )}
    </div>
  );
}
