import { Router } from "express";
import * as adminServices from "./admin.service.js";
import * as adminValidation from "./admin.validation.js";
import asyncHandler from "../../utils/ErrorHandler/asyncHandler.js";
import { Validation } from "../../Middlewares/validation.middleware.js";
import { allowTo, authentication } from "../../Middlewares/auth.middleware.js";

import { changeRoleMiddleWare } from "./admin.middleware.js";

const router = Router();

router.get(
  "/",
  authentication(),
  allowTo(["admin"]),
  asyncHandler(adminServices.getAllUsersAndPosts)
);

router.patch(
  "/role",
  authentication(),
  allowTo(["admin"]),
  Validation(adminValidation.changeRoleSchema),
  changeRoleMiddleWare,
  asyncHandler(adminServices.changeRole)
);

export default router;
