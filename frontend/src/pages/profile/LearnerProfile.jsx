import { useParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { GET_LEARNER_PROFILE } from "../../graphql/queries/profile.queries";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileStats from "../../components/profile/ProfileStats";
import ProfileAbout from "../../components/profile/ProfileAbout";

export default function LearnerProfile() {
  const { userId } = useParams();

  const { data, loading, error, refetch } = useQuery(GET_LEARNER_PROFILE, {
    variables: { userId },
    skip: !userId,
  });

  if (loading) {
    return <p>Loading learner profile...</p>;
  }

  if (error) {
    return (
      <div>
        <p>{error.message}</p>

        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }

  const profile = data?.learnerProfile;

  if (!profile) {
    return <p>Learner not found.</p>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <ProfileHeader profile={profile} />

      <ProfileStats stats={profile.stats} />

      <ProfileAbout profile={profile} />
    </div>
  );
}
