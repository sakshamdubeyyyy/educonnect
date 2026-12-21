import { gql } from "@apollo/client";

export const LEARNER_FRAGMENT = gql`
  fragment LearnerFields on LearnerSummary {
    id
    name
    headline
    isFollowing
    followerCount
    followingCount
  }
`;
