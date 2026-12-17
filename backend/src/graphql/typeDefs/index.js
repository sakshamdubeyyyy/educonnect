import { typeDefs as existingTypeDefs } from "../typeDefs.js";
import { baseTypeDefs } from "./base.typeDefs.js";
import { profileTypeDefs } from "./profile.typeDefs.js";
import { postTypeDefs } from "./post.typeDefs.js";

export const typeDefs = [existingTypeDefs, baseTypeDefs, profileTypeDefs, postTypeDefs];
