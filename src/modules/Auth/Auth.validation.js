import joi from "joi";
import { generalfields } from "../../Middlewares/validation.middleware.js";

export const registerSchema = joi.object({
  userName: generalfields.UserName.required(),
  email: generalfields.email.required(),
  password: generalfields.password.required(),
  confirmPassword: generalfields.confirmPassword.required(),
  phone: generalfields.phone,
});
export const confirmEmailSchema = joi.object({
  email: generalfields.email.required(),
  otp: generalfields.otp.required(),
});
export const loginSchema = joi.object({
  email: generalfields.email.required(),
  password: generalfields.password.required(),
});
export const forgetPasswordSchema = joi.object({
  email: generalfields.email.required(),
});
export const verifyForgetPasswordOtpSchema = joi.object({
  email: generalfields.email.required(),
  otp: generalfields.otp.required(),
});
export const resetPasswordSchema = joi.object({
  email: generalfields.email.required(),
  password: generalfields.password.required(),
  confirmPassword: generalfields.confirmPassword.required(),
});
