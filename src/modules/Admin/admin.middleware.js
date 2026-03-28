import { roletypes, UserModel } from "../../DB/Models/user.model.js";

export const changeRoleMiddleWare = async (req, res, next) => {
  const { userId } = req.body;

  const allRoles = Object.values(roletypes);

  const userReq = req.user;

  const targetUser = await UserModel.findById(userId);
  if (!targetUser) return next(new Error("user not found", { cause: 404 }));

  const userReqRole = userReq.role;

  const targetUserRole = targetUser.role;

  const userReqIndex = allRoles.indexOf(userReqRole);

  const targetUserIndex = allRoles.indexOf(targetUserRole);

  const canModify = userReqIndex < targetUserIndex;

  if (!canModify) return next(new Error("unauthorized", { cause: 403 }));

  return next();
};
