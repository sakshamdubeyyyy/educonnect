import { useMutation, useApolloClient } from "@apollo/client/react";
import toast from "react-hot-toast";
import {
  FOLLOW_LEARNER,
  UNFOLLOW_LEARNER,
} from "../../graphql/mutations/follow.mutations";
import { GET_FOLLOW_STATUS } from "../../graphql/queries/follow.queries";

export default function FollowButton({
  learnerId,
  isFollowing,
  followerCount = 0,
  followingCount = 0,
}) {
  // Retrieve the existing Apollo Client instance
  const client = useApolloClient();
  const [follow, followState] = useMutation(FOLLOW_LEARNER);
  const [unfollow, unfollowState] = useMutation(UNFOLLOW_LEARNER);
  const loading = followState.loading || unfollowState.loading;

  // Invalidate and refresh the personalized Following feed
  async function refreshFollowingFeed() {
    client.cache.evict({
      id: "ROOT_QUERY",
      fieldName: "personalizedFeed",
      args: {
        type: "FOLLOWING",
      },
    });

    client.cache.gc();

    await client.refetchQueries({
      include: ["GetPersonalizedFeed"],

      onQueryUpdated(observableQuery) {
        // Only refresh the Following feed
        if (observableQuery.variables?.type !== "FOLLOWING") {
          return false;
        }

        return observableQuery.refetch({
          ...observableQuery.variables,
          offset: 0,
        });
      },
    });
  }

  async function handleClick() {
    if (loading) return;
    
    const nextFollowing = !isFollowing;
    const mutation = nextFollowing ? follow : unfollow;
    const mutationName = nextFollowing ? "followLearner" : "unfollowLearner";

    try {
      await mutation({
        variables: {
          learnerId,
        },

        // Optimistically update the UI
        optimisticResponse: {
          [mutationName]: {
            __typename: "FollowPayload",
            learnerId,
            isFollowing: nextFollowing,

            followerCount: Math.max(
              0,
              followerCount + (nextFollowing ? 1 : -1),
            ),

            followingCount,
          },
        },

        // Update existing normalized cache entries
        update(cache, { data }) {
          const result = data?.[mutationName];
          if (!result) return;
          const cacheId = cache.identify({
            __typename: "LearnerSummary",
            id: learnerId,
          });

          if (cacheId) {
            cache.modify({
              id: cacheId,
              fields: {
                isFollowing: () => result.isFollowing,
                followerCount: () => result.followerCount,
                followingCount: () => result.followingCount,
              },
            });
          }

          // Update the learner's follow status
          cache.writeQuery({
            query: GET_FOLLOW_STATUS,
            variables: { learnerId },
            data: {
              followStatus: result,
            },
          });
        },

        // Refresh affected profile and relationship queries
        refetchQueries: [
          "GetFollowers",
          "GetFollowing",
          "GetMyProfile",
          "GetLearnerProfile",
        ],

        // Reset paginated queries to their first page
        onQueryUpdated(observableQuery) {
          return observableQuery.refetch({
            ...observableQuery.variables,

            ...(typeof observableQuery.variables?.offset === "number"
              ? { offset: 0 }
              : {}),
          });
        },
      });

      toast.success(nextFollowing ? "Learner followed" : "Learner unfollowed");
    } catch (error) {
      toast.error(error.message);
      return;
    }

    // Refresh the Following feed only after mutation success
    try {
      await refreshFollowingFeed();
    } catch (error) {
      console.error("Failed to refresh Following feed:", error);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`rounded-lg px-4 py-2
        text-sm font-medium transition
        disabled:opacity-50
        ${isFollowing ? "border border-gray-300" : "bg-indigo-600 text-white"}`}
    >
      {isFollowing ? "Following" : "Follow"}
    </button>
  );
}
