import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { useNavigate } from "react-router-dom";
import { GET_MY_PROFILE } from "../../graphql/queries/profile.queries";
import { UPDATE_MY_PROFILE } from "../../graphql/mutations/profile.mutations";
import ProfileForm from "../../components/profile/ProfileForm";

export default function EditProfile() {
  const navigate = useNavigate();

  const [saveError, setSaveError] = useState("");

  const { data, loading, error } = useQuery(GET_MY_PROFILE);

  const [updateProfile, { loading: saving }] = useMutation(UPDATE_MY_PROFILE);

  async function handleSave(input) {
    try {
      setSaveError("");

      await updateProfile({
        variables: {
          input,
        },
      });

      navigate("/profile");
    } catch (error) {
      setSaveError(error.message);
    }
  }

  if (loading) {
    return <p>Loading profile...</p>;
  }

  if (error) {
    return <p>{error.message}</p>;
  }

  const profile = data?.myProfile;

  if (!profile) {
    return <p>Profile not found.</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Edit Profile</h1>

        <p className="mt-2 opacity-70">Update your learner information.</p>
      </div>

      <ProfileForm
        key={profile.id}
        profile={profile}
        onSubmit={handleSave}
        saving={saving}
        error={saveError}
      />
    </div>
  );
}
