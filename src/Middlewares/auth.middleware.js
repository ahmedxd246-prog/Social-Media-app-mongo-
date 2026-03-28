import * as dbservice from "../DB/dbservice.js";
import { UserModel } from "../DB/Models/user.model.js";
import asyncHandler from "../utils/ErrorHandler/asyncHandler.js";
import { verifyToken } from "../utils/token/token.js";

export const tokenTypes = {
  access: "access",
  refresh: "refresh",
};
export const decodedToken = async ({
  authorization = "",
  tokenType = tokenTypes.access,
  next = {},
}) => {
  const [bearer, token] = authorization.split(" ");

  if (!bearer || !token)
    return next(new Error("In-valid Token", { cause: 400 }));

  let ACCESS_SIGNATURE = undefined;
  let REFRESH_SIGNATURE = undefined;

  switch (bearer.toLowerCase()) {
    case "user":
      ACCESS_SIGNATURE = process.env.USER_ACCESS_TOKEN;
      REFRESH_SIGNATURE = process.env.USER_REFRESH_TOKEN;
      break;
    case "admin":
      ACCESS_SIGNATURE = process.env.ADMIN_ACCESS_TOKEN;
      REFRESH_SIGNATURE = process.env.ADMIN_REFRESH_TOKEN;
      break;
    default:
      break;
  }
  const decoded = verifyToken({
    token,
    signature: tokenTypes.access ? ACCESS_SIGNATURE : REFRESH_SIGNATURE,
  });
  const user = await dbservice.findOne({
    model: UserModel,
    filter: { _id: decoded._id, isDeleted: false },
  });
  if (!user)
    return next(new Error("User not found or deleted", { cause: 404 }));
  if (user.changecredentials?.getTime() >= decoded.iat * 1000) {
    return next(new Error("In-valid token", { cause: 400 }));
  }
  return user;
};

export const authentication = () => {
  return asyncHandler(async (req, res, next) => {
    const { authorization } = req.headers;
    req.user = await decodedToken({ authorization, next }); // req.user=user
    return next();
  });
};

export const allowTo = (roles = []) => {
  return async (req, res, next) => {
    try {
      if (!roles.includes(req.user.role)) {
        return next(new Error("you are not Allowed", { cause: 403 }));
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
};
