import commentModel from "../../DB/Models/comment.model.js";
import postModel from "../../DB/Models/post.model.js";
import { roletypes } from "../../DB/Models/user.model.js";

export const getAllComments = async (req, res, next) => {
  const { postId } = req.params;

  const comments = await commentModel
    .find({ postId, isDeleted: false, parentComment: { $exists: false } })
    .populate("replies");

  if (!comments) return next(new Error("post not found", { cause: 404 }));

  return res
    .status(200)
    .json({ success: true, message: "All post comments :", data: comments });
};

export const addComment = async (req, res, next) => {
  const { postId } = req.params;
  console.log(postId);

  const post = await postModel.findOne({ _id: postId, isDeleted: false });

  if (!post) return next(new Error("post not found", { cause: 404 }));

  if (!req.body.content && !req.file) {
    return next(
      new Error("comment must have content or image", { cause: 400 })
    );
  }

  const comment = await commentModel.create({
    content: req.body.content,
    image: req.file?.filename,
    createdBy: req.user._id,
    postId,
  });

  return res.status(201).json({
    success: true,
    message: "comment created successfully",
    data: comment,
  });
};

export const updateComment = async (req, res, next) => {
  const { postId, commentId } = req.params;

  const comment = await commentModel.findOne({
    _id: commentId,
    postId,
    isDeleted: false,
  });

  if (!comment) return next(new Error("Comment not found", { cause: 404 }));

  if (comment.createdBy.toString() !== req.user._id.toString())
    return next(new Error("unauthorized", { cause: 401 }));

  const content = req.body?.content?.trim();

  if (!content && !req.file) {
    return next(new Error("nothing to update", { cause: 400 }));
  }

  if (content) {
    comment.content = content;
  }

  if (req.file) {
    comment.image = req.file.filename;
  }

  await comment.save();

  return res.status(200).json({
    success: true,
    message: "comment updated successfully",
    data: comment,
  });
};

export const softDeleteComment = async (req, res, next) => {
  const { postId, commentId } = req.params;

  const comment = await commentModel
    .findOne({
      _id: commentId,
      postId,
      isDeleted: false,
    })
    .populate({
      path: "postId",
      select: "createdBy",
    });

  if (!comment) return next(new Error("comment not found", { cause: 404 }));

  const isCommentOwner =
    comment.createdBy.toString() === req.user._id.toString();

  const isPostOwner =
    comment.postId.createdBy.toString() === req.user._id.toString();

  const isAdmin = req.user.role === roletypes.admin;

  if (!isCommentOwner && !isPostOwner && !isAdmin) {
    return next(new Error("unauthorized", { cause: 403 }));
  }

  await commentModel.findOneAndUpdate(
    { _id: commentId, postId, isDeleted: false },
    { isDeleted: true, deletedBy: req.user._id },
    { new: true }
  );

  return res
    .status(200)
    .json({ success: true, message: "comment deleted successfully" });
};

export const likeAndUnlikeComment = async (req, res, next) => {
  const { commentId } = req.params;

  const comment = await commentModel.findOne({
    _id: commentId,
    isDeleted: false,
  });

  if (!comment) return next(new Error("comment not found", { cause: 404 }));

  if (comment.likes.length > 0) {
    const likeExist = comment.likes.find(
      (like) => like.toString() === req.user._id.toString()
    );

    if (likeExist) {
      const newLikes = comment.likes.filter(
        (like) => like.toString() !== req.user._id.toString()
      );
      comment.likes = newLikes;
    } else {
      comment.likes.push(req.user._id);
    }
  } else {
    comment.likes.push(req.user._id);
  }
  await comment.save();

  return res.status(200).json({ success: true, data: comment });
};

export const addReply = async (req, res, next) => {
  const { postId, commentId } = req.params;

  const comment = await commentModel.findOne({
    _id: commentId,
    postId,
    isDeleted: false,
  });

  if (!comment) return next(new Error("Comment not found", { cause: 404 }));

  const reply = await commentModel.create({
    content: req.body?.content,
    image: req.file?.filename,
    parentComment: comment,
    postId,
    createdBy: req.user._id,
  });

  if (!reply) return next(new Error("Can't add this reply", { cause: 400 }));

  return res.status(201).json({
    success: true,
    message: `reply added successfully to this comment ${comment.content}`,
  });
};
