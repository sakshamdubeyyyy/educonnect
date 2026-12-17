import { gql } from "@apollo/client";
import { PROFILE_FIELDS } from "../fragments/profile.fragments";

export const GET_MY_PROFILE = gql`
  query MyProfile {
    myProfile {
      ...ProfileFields
    }
  }

  ${PROFILE_FIELDS}
`;

export const GET_LEARNER_PROFILE = gql`
  query LearnerProfile($userId: ID!) {
    learnerProfile(userId: $userId) {
      ...ProfileFields
    }
  }

  ${PROFILE_FIELDS}
`;
