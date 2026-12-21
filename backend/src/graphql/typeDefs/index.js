import { typeDefs as existingTypeDefs } from "../typeDefs.js";
import { baseTypeDefs } from "./base.typeDefs.js";
import { profileTypeDefs } from "./profile.typeDefs.js";
import { postTypeDefs } from "./post.typeDefs.js";
import { commentTypeDefs } from "./comment.typeDefs.js";
import { feedTypeDefs } from "./feed.typeDefs.js";
import { followTypeDefs } from "./follow.typeDefs.js";

export const typeDefs = [existingTypeDefs, baseTypeDefs, profileTypeDefs, postTypeDefs, commentTypeDefs, feedTypeDefs, followTypeDefs];
