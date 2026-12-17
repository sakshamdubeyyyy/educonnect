import { gql } from "@apollo/client";
import { PROFILE_FIELDS } from "../fragments/profile.fragments";

export const UPDATE_MY_PROFILE = gql`
  mutation UpdateMyProfile($input: UpdateProfileInput!) {
    updateMyProfile(input: $input) {
      ...ProfileFields
    }
  }

  ${PROFILE_FIELDS}
`;
