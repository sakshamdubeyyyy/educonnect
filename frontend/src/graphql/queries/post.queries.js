import { gql } from "@apollo/client";
import { POST_FIELDS } from "../fragments/post.fragments";

export const GET_POSTS = gql`
  ${POST_FIELDS}

  query GetPosts($first: Int, $after: String) {
    posts(first: $first, after: $after) {
      nodes {
        ...PostFields
      }

      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

export const GET_COURSE_POSTS = gql`
  ${POST_FIELDS}

  query GetCoursePosts($courseId: ID!, $first: Int, $after: String) {
    coursePosts(courseId: $courseId, first: $first, after: $after) {
      nodes {
        ...PostFields
      }

      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

export const GET_POST = gql`
  ${POST_FIELDS}

  query GetPost($id: ID!) {
    post(id: $id) {
      ...PostFields
    }
  }
`;
