import joi from "joi";
import { generalfields } from "../../Middlewares/validation.middleware.js";

export const addCommentSchema = joi
  .object({
    postId: generalfields.id.required(),
    content: joi.string().min(1).max(5000),
    file: generalfields.fileObject,
  })
  .required();

export const updateCommentSchema = joi
  .object({
    postId: generalfields.id.required(),
    commentId: generalfields.id.required(),
    content: joi.string().min(1).max(5000),
    file: generalfields.fileObject,
  })
  .required();

export const softDeleteCommentSchema = joi
  .object({
    postId: generalfields.id.required(),
    commentId: generalfields.id.required(),
  })
  .required();

export const getAllCommentsSchema = joi
  .object({
    postId: generalfields.id.required(),
  })
  .required();

export const likeAndUnlikeCommentSchema = joi
  .object({
    commentId: generalfields.id.required(),
  })
  .required();

export const addReplySchema = joi
  .object({
    commentId: generalfields.id.required(),
    postId: generalfields.id.required(),
    content: joi.string().min(1).max(5000),
    file: generalfields.fileObject,
  })
  .or("content", "file");
