import * as dbservice from "../../DB/dbservice.js";
import { UserModel } from "../../DB/Models/user.model.js";
import emailEvent from "../../utils/email/email.event.js";
import { compare, hash } from "../../utils/hashing/hash.js";

export const getProfile = async (req, res, next) => {
  const user = await dbservice.findOne({
    model: UserModel,
    filter: { _id: req.user._id },
    populate: [{ path: "viewers.userId", select: "userName email image -_id" }],
  });
  return res.status(200).json({ success: true, user });
};

export const shareProfile = async (req, res, next) => {
  const { profileId } = req.params;

  if (profileId === req.user._id.toString()) {
    return res.status(200).json({
      success: true,
      message: "This is your own profile",
      User: req.user,
    });
  }

  let user = await dbservice.findOne({
    model: UserModel,
    filter: { _id: profileId, isDeleted: false },
  });

  if (!user) return next(new Error("User not found", { cause: 404 }));

  if (user.viewers) {
    const alreadyviewed = user.viewers.filter(
      (view) => view.userId.toString() === req.user._id.toString()
    );
    if (alreadyviewed.length > 0) {
      user = await dbservice.findOneAndUpdate({
        model: UserModel,
        filter: { _id: profileId, "viewers.userId": req.user._id },
        data: {
          $set: { "viewers.$.time": Date.now() },
          $inc: { "viewers.$.totalUserViews": 1 },
        },
        options: { new: true, runValidators: true },
      });
    } else {
      user = await dbservice.findOneAndUpdate({
        model: UserModel,
        filter: { _id: profileId },
        data: {
          $push: {
            viewers: {
              userId: req.user._id,
              time: Date.now(),
              totalUserViews: 1,
            },
          },
        },
        options: { new: true, runValidators: true },
      });
    }
  }
  return res.status(200).json({
    success: true,
    data: user,
  });
};

export const updateEmail = async (req, res, next) => {
  const { email } = req.body;

  if (await dbservice.findOne({ model: UserModel, filter: { email } }))
    return next(new Error("Email already exist", { cause: 409 }));
  await dbservice.updateOne({
    model: UserModel,
    filter: { _id: req.user._id, isDeleted: false },
    data: { tempEmail: email },
    options: { new: true, runValidators: true },
  });
  emailEvent.emit("sendEmail", req.user.email, req.user.userName, req.user._id);
  emailEvent.emit("updateEmail", email, req.user.userName, req.user._id);
  return res.status(200).json({ success: true, data: {} });
};

export const resetEmail = async (req, res, next) => {
  const { oldCode, newCode } = req.body;
  if (
    !compare({ plainText: oldCode, hashed: req.user.confirmEmailOtp }) ||
    !compare({ plainText: newCode, hashed: req.user.tempEmailOtp })
  )
    return next(new Error("In-Valid otp", { cause: 400 }));
  await dbservice.updateOne({
    model: UserModel,
    filter: { _id: req.user._id, isDeleted: false },
    data: {
      email: req.user.tempEmail,
      changecredentials: Date.now(),
      $unset: { tempEmail: "", confirmEmailOtp: "", tempEmailOtp: "" },
    },
    options: { new: true, runValidators: true },
  });
  return res.status(200).json({
    success: true,
    message: "Email updated Successfully",
    date: req.user,
  });
};

export const updatePassword = async (req, res, next) => {
  const { oldPassword, password } = req.body;
  const user = await dbservice.findOne({
    model: UserModel,
    filter: { _id: req.user._id, isDeleted: false },
  });
  if (!compare({ plainText: oldPassword, hashed: user.password }))
    return next(new Error("old password is incorrect", { cause: 400 }));
  if (compare({ plainText: password, hashed: user.password }))
    return next(new Error("you entered the old password", { cause: 400 }));
  await dbservice.updateOne({
    model: UserModel,
    filter: { _id: req.user._id, isDeleted: false },
    data: { tempPassword: password },
  });
  emailEvent.emit(
    "resetPassword",
    req.user.email,
    req.user.userName,
    req.user._id
  );
  return res
    .status(200)
    .json({ success: true, message: "Otp sent successfully" });
};

export const resetPassword = async (req, res, next) => {
  const { otp } = req.body;

  const user = await dbservice.findOne({
    model: UserModel,
    filter: { _id: req.user._id, isDeleted: false },
  });

  if (!compare({ plainText: otp, hashed: user.forgetPasswordOtp }))
    return next(new Error("In-Valid otp", { cause: 400 }));

  await dbservice.updateOne({
    model: UserModel,
    filter: { _id: req.user._id, isDeleted: false },
    data: {
      password: hash({ plainText: req.user.tempPassword }),
      changecredentials: Date.now(),
      $unset: { forgetPasswordOtp: "", tempPassword: "" },
    },
  });

  return res
    .status(200)
    .json({ success: true, message: "password updated successfully" });
};

export const updateProfile = async (req, res, next) => {
  const user = await dbservice.updateOne({
    model: UserModel,
    filter: { _id: req.user._id, isDeleted: false },
    data: { ...req.body },
  });
  return res
    .status(200)
    .json({ success: true, message: "profile updated successfully" });
};

export const uploadImageDisk = async (req, res, next) => {
  const user = await dbservice.findByIdAndUpdate({
    model: UserModel,
    id: { _id: req.user._id },
    data: { image: req.file.path },
    options: { new: true, runValidators: true },
  });
  return res.status(200).json({ success: true, data: { user } });
};

export const uploadMultipleImageDisk = async (req, res, next) => {
  const user = await dbservice.findByIdAndUpdate({
    model: UserModel,
    id: { _id: req.user._id },
    data: { coverImages: req.files.map((obj) => obj.path) },
    options: { new: true, runValidators: true },
  });
  return res.status(200).json({ success: true, data: { user } });
};
