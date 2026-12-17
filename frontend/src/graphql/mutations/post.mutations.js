import { gql } from "@apollo/client";
import { POST_FIELDS } from "../fragments/post.fragments";

export const CREATE_POST = gql`
  ${POST_FIELDS}

  mutation CreatePost($input: CreatePostInput!) {
    createPost(input: $input) {
      ...PostFields
    }
  }
`;

export const UPDATE_POST = gql`
  ${POST_FIELDS}

  mutation UpdatePost($id: ID!, $input: UpdatePostInput!) {
    updatePost(id: $id, input: $input) {
      ...PostFields
    }
  }
`;

export const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id) {
      success
      id
      message
    }
  }
`;
