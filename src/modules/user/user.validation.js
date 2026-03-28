import joi from "joi";
import { generalfields } from "../../Middlewares/validation.middleware.js";

export const shareProfileSchema = joi
  .object({
    profileId: generalfields.id.required(),
  })
  .required();

export const updateEmailSchema = joi
  .object({
    email: generalfields.email.required(),
  })
  .required();

export const resetEmailSchema = joi
  .object({
    oldCode: generalfields.otp.required(),
    newCode: generalfields.otp.required(),
  })
  .required();

export const updatePasswordSchema = joi
  .object({
    oldPassword: generalfields.password.required(),
    password: generalfields.password.required(),
    confirmPassword: generalfields.confirmPassword.required(),
  })
  .required();

export const resetPasswordSchema = joi
  .object({
    otp: generalfields.otp.required(),
  })
  .required();

export const updateProfileSchema = joi
  .object({
    userName: generalfields.UserName,
    address: generalfields.address,
    gender: generalfields.gender,
    phone: generalfields.phone,
    DOB: generalfields.DOB,
  })
  .required();
