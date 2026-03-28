import postModel from "../../DB/Models/post.model.js";
import { roletypes } from "../../DB/Models/user.model.js";

export const getAllPosts = async (req, res, next) => {
  const posts = await postModel
    .find()
    .populate("comments", "image likes createdBy");

  return res
    .status(200)
    .json({ success: true, message: "All posts :", data: posts });
};

export const addPost = async (req, res, next) => {
  const { content } = req.body;

  const imagesData = req.files?.map((file) => file.filename) || [];

  const post = await postModel.create({
    content,
    images: imagesData,
    createdBy: req.user._id,
  });

  if (!post) return next(new Error("can't create the post", { cause: 400 }));
  return res.status(201).json({
    success: true,
    message: "post created successfully",
    data: post,
  });
};

export const updatePost = async (req, res, next) => {
  const { postId } = req.params;

  const post = await postModel.findOne({
    _id: postId,
    createdBy: req.user._id,
    isDeleted: false,
  });

  if (!post) return next(new Error("Post nt found", { cause: 404 }));

  if (req.body.content) {
    post.content = req.body.content;
  }
  if (req.files) {
    post.images = req.files?.map((file) => file.filename);
  }
  await post.save();
  return res
    .status(200)
    .json({ success: true, message: "post updated successfully", data: post });
};

export const softDeletePost = async (req, res, next) => {
  const { postId } = req.params;

  const post = await postModel.findOne({
    _id: postId,
    isDeleted: false,
  });

  if (!post) return next(new Error("post not found", { cause: 404 }));

  if (
    post.createdBy.toString() === req.user._id.toString() ||
    req.user.role === roletypes.admin
  ) {
    post.deletedBy = req.user._id;

    post.isDeleted = true;

    await post.save();
  } else {
    return next(new Error("Not authorized", { cause: 401 }));
  }

  return res
    .status(200)
    .json({ success: true, message: "post deleted successfully", data: post });
};

export const restorePost = async (req, res, next) => {
  const { postId } = req.params;

  let post = await postModel.findOne({ _id: postId, isDeleted: true });

  if (!post) return next(new Error("post not found", { cause: 404 }));

  if (post.createdBy.toString() !== req.user._id.toString())
    return next(new Error("Not authorized", { cause: 401 }));

  post = await postModel.updateOne(
    { _id: postId, isDeleted: true, deletedBy: req.user._id },
    { $unset: { deletedBy: "" }, isDeleted: false }
  );

  return res
    .status(200)
    .json({ success: true, message: "post restored successfully" });
};

export const getSinglePost = async (req, res, next) => {
  const { postId } = req.params;

  const post = await postModel
    .findOne({
      _id: postId,
      isDeleted: false,
    })
    .populate([
      {
        path: "comments",
        match: { parentComment: { $exists: false } },
        select: "image likes createdBy",
        populate: [{ path: "replies" }],
      },
      { path: "createdBy", select: "userName image -_id" },
    ]);

  if (!post) return next(new Error("Post not found", { cause: 404 }));

  return res
    .status(200)
    .json({ success: true, message: "your post :", data: post });
};

export const getActivePosts = async (req, res, next) => {
  let posts;

  if (req.user.role == roletypes.admin) {
    posts = await postModel
      .find({ isDeleted: false })
      .populate([
        { path: "createdBy", select: "userName image  -_id" },
        { path: "comments" },
      ]);
  } else {
    posts = await postModel
      .find({ isDeleted: false, createdBy: req.user._id })
      .populate([
        { path: "createdBy", select: "userName image  -_id" },
        { path: "comments" },
      ]);
  }

  return res
    .status(200)
    .json({ success: true, message: "All active posts :", data: posts });
};

export const getFreezedPosts = async (req, res, next) => {
  let posts;

  if (req.user.role === roletypes.admin) {
    posts = await postModel
      .find({ isDeleted: true })
      .populate([
        { path: "createdBy", select: "userName image  -_id" },
        { path: "comments" },
      ]);
  } else {
    posts = await postModel
      .find({ isDeleted: true, createdBy: req.user._id })
      .populate([
        { path: "createdBy", select: "userName image  -_id" },
        { path: "comments" },
      ]);
  }

  return res
    .status(200)
    .json({ success: true, message: "All freezed  posts :", data: posts });
};

export const likeAndUnlikePost = async (req, res, next) => {
  const { postId } = req.params;

  const post = await postModel.findOne({ _id: postId, isDeleted: false });

  if (!post) return next(new Error("post not found", { cause: 404 }));

  if (post.likes.length > 0) {
    const likeExist = post.likes.find(
      (like) => like.toString() === req.user._id.toString()
    );

    if (likeExist) {
      const newLikes = post.likes.filter(
        (like) => like._id.toString() !== req.user._id.toString()
      );
      post.likes = newLikes;
    } else {
      post.likes.push(req.user._id);
    }
  } else {
    post.likes.push(req.user._id);
  }
  await post.save();

  return res.status(200).json({ success: true, data: post });
};
