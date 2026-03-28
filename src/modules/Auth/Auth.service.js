import { roletypes, UserModel } from "../../DB/Models/user.model.js";
import { compare, hash } from "../../utils/hashing/hash.js";
import emailEvent from "../../utils/email/email.event.js";
import { encrypt } from "../../utils/encryption/encrypt.js";
import { generateToken, verifyToken } from "../../utils/token/token.js";
import * as dbservice from "../../DB/dbservice.js";
import { decodedToken, tokenTypes } from "../../Middlewares/auth.middleware.js";

export const register = async (req, res, next) => {
  const { email, password } = req.body;
  const user = await dbservice.findOne({ model: UserModel, filter: { email } });
  if (user) return next(new Error("User already exist", { cause: 409 }));
  if (req.body.phone) {
    req.body.phone = encrypt({ plainText: req.body.phone });
  }
  const hashpassword = hash({
    plainText: password,
    saltRound: process.env.SALT_ROUNDS,
  });
  const newUser = await dbservice.create({
    model: UserModel,
    data: { ...req.body, password: hashpassword },
  });
  emailEvent.emit("sendEmail", email, newUser.userName, newUser._id);
  return res
    .status(201)
    .json({ success: true, message: "User Registerd successfully", newUser });
};

export const confirmEmail = async (req, res, next) => {
  const { email, otp } = req.body;
  const user = await dbservice.findOne({ model: UserModel, filter: { email } });
  if (!user) return next(new Error("User not found", { cause: 404 }));
  if (user.confirmEmail == true)
    return next(new Error("Email already verified", { cause: 409 }));
  if (!compare({ plainText: otp, hashed: user.confirmEmailOtp }))
    return next(new Error("Invalid otp", { cause: 400 }));
  await dbservice.updateOne({
    model: UserModel,
    filter: { email },
    data: { confirmEmail: true, $unset: { confirmEmailOtp: "" } },
  });
  return res
    .status(200)
    .json({ success: true, message: "email acctivated successfully", user });
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  const user = await dbservice.findOne({ model: UserModel, filter: { email } });
  if (!user) return next(new Error("User not found", { cause: 404 }));
  if (user.confirmEmail == false)
    return next(new Error("please confirm you email", { cause: 400 }));
  if (!compare({ plainText: password, hashed: user.password }))
    return next(new Error("In-valid email or password", { cause: 400 }));
  const access_token = generateToken({
    payload: { _id: user._id, isDeleted: false },
    signature:
      user.role == roletypes.user
        ? process.env.USER_ACCESS_TOKEN
        : process.env.ADMIN_ACCESS_TOKEN,
    options: { expiresIn: process.env.ACCESS_TOKEN_EXPIRES },
  });
  const refresh_token = generateToken({
    payload: { _id: user._id, isDeleted: false },
    signature:
      user.role == roletypes.user
        ? process.env.USER_REFRESH_TOKEN
        : process.env.ADMIN_REFRESH_TOKEN,
    options: { expiresIn: process.env.ACCESS_TOKEN_EXPIRES },
  });
  return res
    .status(200)
    .json({ success: true, token: { access_token, refresh_token } });
};

export const refresh_token = async (req, res, next) => {
  const { authorization } = req.headers;
  const user = await decodedToken({
    authorization,
    tokenType: tokenTypes.refresh,
    next,
  });

  const access_token = generateToken({
    payload: { _id: user._id, isDeleted: false },
    signature:
      user.role == roletypes.user
        ? process.env.USER_ACCESS_TOKEN
        : process.env.ADMIN_ACCESS_TOKEN,
  });
  const refresh_token = generateToken({
    payload: { _id: user._id, isDeleted: false },
    signature:
      user.role == roletypes.user
        ? process.env.USER_REFRESH_TOKEN
        : process.env.ADMIN_REFRESH_TOKEN,
  });
  return res
    .status(200)
    .json({ success: true, token: { access_token, refresh_token } });
};

export const forgetPassword = async (req, res, next) => {
  const { email } = req.body;
  const user = await dbservice.findOne({
    model: UserModel,
    filter: { email, isDeleted: false },
  });
  if (!user) return next(new Error("User not found", { cause: 404 }));
  emailEvent.emit("resetPassword", email, user.userName);
  return res
    .status(200)
    .json({ success: true, message: "Email sent successfully" });
};

export const verifyForgetPasswordOtp = async (req, res, next) => {
  const { email, otp } = req.body;
  const user = await dbservice.findOne({
    model: UserModel,
    filter: { email, isDeleted: false },
  });
  if (!user) return next(new Error("User not found", { cause: 404 }));
  if (!compare({ plainText: otp, hashed: user.forgetPasswordOtp }))
    return next(new Error("In-valid otp", { cause: 401 }));
  return res.status(200).json({ success: true, message: "Correct Otp" });
};

export const resetPassword = async (req, res, next) => {
  const { email, password } = req.body;
  const user = await dbservice.findOne({
    model: UserModel,
    filter: { email, isDeleted: false },
  });
  if (!user) return next(new Error("User not found", { cause: 404 }));
  if (compare({ plainText: password, hashed: user.password }))
    return next(new Error("you entered your old password", { cause: 400 }));
  const hashpassword = hash({ plainText: password });
  await dbservice.updateOne({
    model: UserModel,
    filter: { email },
    data: {
      password: hashpassword,
      $unset: { forgetPasswordOtp: "" },
    },
  });
  return res
    .status(200)
    .json({ success: true, message: "Password Reseted Seuccessfully" });
};
