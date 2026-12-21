import { useQuery } from "@apollo/client/react";
import { GET_MY_PROFILE } from "../../graphql/queries/profile.queries";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileStats from "../../components/profile/ProfileStats";
import ProfileAbout from "../../components/profile/ProfileAbout";
import ProfileCompletion from "../../components/profile/ProfileCompletion";

export default function MyProfile() {
  const { data, loading, error, refetch } = useQuery(GET_MY_PROFILE);

  if (loading) {
    return <p>Loading your profile...</p>;
  }

  if (error) {
    return (
      <div>
        <p>{error.message}</p>

        <button onClick={() => refetch()}>Try again</button>
      </div>
    );
  }

  const profile = data?.myProfile;

  if (!profile) {
    return <p>Profile not found.</p>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">My Profile</h1>
      <ProfileHeader profile={profile} isOwnProfile />
      <ProfileStats stats={profile.stats} userId={profile.userId} />
      <ProfileCompletion completion={profile.profileCompletion} />
      <ProfileAbout profile={profile} />
    </div>
  );
}
