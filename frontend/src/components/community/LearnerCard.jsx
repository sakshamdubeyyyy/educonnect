import { Link } from "react-router-dom";
import FollowButton from "./FollowButton";

export default function LearnerCard({ learner, currentUserId }) {
  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-center gap-3">
        <div
          className="flex h-12 w-12
          items-center justify-center
          rounded-full bg-indigo-100
          font-semibold text-indigo-700"
        >
          {learner.name.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1">
          <Link to={`/learners/${learner.id}`} className="font-semibold">
            {learner.name}
          </Link>

          <p className="text-sm text-gray-500">
            {learner.headline || "Learner"}
          </p>
        </div>

        {learner.id !== currentUserId && (
          <FollowButton
            learnerId={learner.id}
            isFollowing={learner.isFollowing}
            followerCount={learner.followerCount}
            followingCount={learner.followingCount}
          />
        )}
      </div>

      <div className="mt-4 flex gap-4 text-sm">
        <Link to={`/learners/${learner.id}/followers`}>
          {learner.followerCount} followers
        </Link>

        <Link to={`/learners/${learner.id}/following`}>
          {learner.followingCount} following
        </Link>
      </div>
    </div>
  );
}
