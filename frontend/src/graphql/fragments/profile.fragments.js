import { gql } from "@apollo/client";

export const PROFILE_FIELDS = gql`
  fragment ProfileFields on LearnerProfile {
    id
    userId
    name

    headline
    bio
    avatarUrl
    location

    website
    githubUrl
    linkedinUrl

    interests

    joinedAt
    createdAt
    updatedAt

    profileCompletion

    stats {
      followers
      following
      posts
      enrolledCourses
      completedCourses
    }
  }
`;
