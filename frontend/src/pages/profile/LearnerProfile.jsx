import { useParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { useAuth } from "../../hooks/useAuth";
import { GET_LEARNER_PROFILE } from "../../graphql/queries/profile.queries";
import { GET_FOLLOW_STATUS } from "../../graphql/queries/follow.queries";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileStats from "../../components/profile/ProfileStats";
import ProfileAbout from "../../components/profile/ProfileAbout";
import FollowButton from "../../components/community/FollowButton";

export default function LearnerProfile() {
  const { userId } = useParams();

  const { user } = useAuth();
  const currentUserId = user?.id;

  // Fetch learner profile
  const { data, loading, error, refetch } = useQuery(GET_LEARNER_PROFILE, {
    variables: { userId },
    skip: !userId,
  });

  const profile = data?.learnerProfile;

  // Fetch follow status
  const {
    data: followData,
    loading: followLoading,
    error: followError,
    refetch: refetchFollowStatus,
  } = useQuery(GET_FOLLOW_STATUS, {
    variables: {
      learnerId: profile?.userId,
    },
    skip: !profile?.userId,
    fetchPolicy: "cache-and-network",
  });

  const followStatus = followData?.followStatus;

  // Merge follow statistics with existing profile statistics
  const stats = {
    ...profile?.stats,

    followers: followStatus?.followerCount ?? profile?.stats?.followers ?? 0,

    following: followStatus?.followingCount ?? profile?.stats?.following ?? 0,
  };

  // Profile loading state
  if (loading) {
    return <p>Loading learner profile...</p>;
  }

  // Profile error state
  if (error) {
    return (
      <div>
        <p>{error.message}</p>

        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }

  // Profile not found
  if (!profile) {
    return <p>Learner not found.</p>;
  }

  const isOwnProfile = profile.userId === currentUserId;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      {/* Profile header */}

      <ProfileHeader profile={profile} />

      {/* Follow / Unfollow button */}

      {currentUserId && !isOwnProfile && (
        <div className="flex items-center gap-3">
          {followLoading && !followStatus && (
            <p className="text-sm opacity-70">Loading follow status...</p>
          )}

          {followError && (
            <div className="space-y-2">
              <p className="text-sm text-red-500">
                Unable to load follow status.
              </p>

              <button
                onClick={() => refetchFollowStatus()}
                className="rounded-lg border px-3 py-1 text-sm"
              >
                Try again
              </button>
            </div>
          )}

          {followStatus && <FollowButton {...followStatus} />}
        </div>
      )}

      {/* Profile statistics */}

      <ProfileStats stats={stats} userId={profile.userId} />
      {/* Profile information */}

      <ProfileAbout profile={profile} />
    </div>
  );
}
