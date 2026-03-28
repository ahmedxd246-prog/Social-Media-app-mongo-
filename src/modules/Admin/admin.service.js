import postModel from "../../DB/Models/post.model.js";
import { UserModel } from "../../DB/Models/user.model.js";

export const getAllUsersAndPosts = async (req, res, next) => {
  const results = await Promise.all([postModel.find({}), UserModel.find({})]);

  return res
    .status(200)
    .json({ success: true, message: "All users and posts :", data: results });
};

export const changeRole = async (req, res, next) => {
  const { role, userId } = req.body;

  await UserModel.findOneAndUpdate(
    { _id: userId },
    { role },
    { new: true, runValidators: true }
  );

  return res
    .status(200)
    .json({ success: true, message: "user role updated successfully" });
};
