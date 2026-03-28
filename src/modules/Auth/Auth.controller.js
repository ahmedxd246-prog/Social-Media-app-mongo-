import { Router } from "express";
import * as authservice from "./Auth.service.js";
import * as authvalidation from "./Auth.validation.js";
import { Validation } from "../../Middlewares/validation.middleware.js";
import asyncHandler from "../../utils/ErrorHandler/asyncHandler.js";

const router = Router();

router.post(
  "/register",
  Validation(authvalidation.registerSchema),
  asyncHandler(authservice.register)
);
router.patch(
  "/confirm_email",
  Validation(authvalidation.confirmEmailSchema),
  asyncHandler(authservice.confirmEmail)
);
router.post(
  "/login",
  Validation(authvalidation.loginSchema),
  asyncHandler(authservice.login)
);
router.get("/refresh_token", asyncHandler(authservice.refresh_token));
router.patch(
  "/forget_password",
  Validation(authvalidation.forgetPasswordSchema),
  asyncHandler(authservice.forgetPassword)
);
router.post(
  "/verifyOtp",
  Validation(authvalidation.verifyForgetPasswordOtpSchema),
  asyncHandler(authservice.verifyForgetPasswordOtp)
);
router.patch(
  "/reset_password",
  Validation(authvalidation.resetPasswordSchema),
  asyncHandler(authservice.resetPassword)
);
export default router;
