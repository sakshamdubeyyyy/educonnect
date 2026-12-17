import { authenticateUser } from "../utils/auth.utils.js";

export const authenticate = async (req, res, next) => {
  try {
    req.user = await authenticateUser(req.headers.authorization);
    next();
  } catch (error) {
    next(error);
  }
};
