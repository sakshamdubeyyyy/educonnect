import { gql } from "@apollo/client";

export const FOLLOW_LEARNER = gql`
  mutation FollowLearner($learnerId: ID!) {
    followLearner(learnerId: $learnerId) {
      learnerId
      isFollowing
      followerCount
      followingCount
    }
  }
`;

export const UNFOLLOW_LEARNER = gql`
  mutation UnfollowLearner($learnerId: ID!) {
    unfollowLearner(learnerId: $learnerId) {
      learnerId
      isFollowing
      followerCount
      followingCount
    }
  }
`;
