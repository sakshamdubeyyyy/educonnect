import { gql } from "@apollo/client";
import { LEARNER_FRAGMENT } from "../fragments/learner.fragments";

export const DISCOVER_LEARNERS = gql`
  ${LEARNER_FRAGMENT}

  query DiscoverLearners($search: String, $offset: Int, $limit: Int) {
    discoverLearners(search: $search, offset: $offset, limit: $limit) {
      items {
        ...LearnerFields
      }
      hasMore
    }
  }
`;

export const GET_FOLLOWERS = gql`
  ${LEARNER_FRAGMENT}

  query GetFollowers($learnerId: ID!, $offset: Int, $limit: Int) {
    followers(learnerId: $learnerId, offset: $offset, limit: $limit) {
      items {
        ...LearnerFields
      }
      hasMore
    }
  }
`;

export const GET_FOLLOWING = gql`
  ${LEARNER_FRAGMENT}

  query GetFollowing($learnerId: ID!, $offset: Int, $limit: Int) {
    following(learnerId: $learnerId, offset: $offset, limit: $limit) {
      items {
        ...LearnerFields
      }
      hasMore
    }
  }
`;

export const GET_FOLLOW_STATUS = gql`
  query GetFollowStatus($learnerId: ID!) {
    followStatus(learnerId: $learnerId) {
      learnerId
      isFollowing
      followerCount
      followingCount
    }
  }
`;
