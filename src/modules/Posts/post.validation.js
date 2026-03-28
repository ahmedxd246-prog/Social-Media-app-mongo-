import joi from "joi";
import { generalfields } from "../../Middlewares/validation.middleware.js";

export const addPostSchema = joi
  .object({
    content: joi.string().min(2).max(5000),
    file: joi.array().items(joi.object(generalfields.fileObject)),
  })
  .or("content", "file");

export const updatePostSchema = joi
  .object({
    postId: generalfields.id.required(),
    content: joi.string().min(2).max(5000),
    file: joi.array().items(joi.object(generalfields.fileObject)),
  })
  .required();

export const deletePostSchema = joi
  .object({
    postId: generalfields.id.required(),
  })
  .required();

export const resotrePostSchema = joi
  .object({
    postId: generalfields.id.required(),
  })
  .required();

export const getSinglePostSchema = joi
  .object({
    postId: generalfields.id.required(),
  })
  .required();

export const likeAndUnlikeSchema = joi
  .object({
    postId: generalfields.id.required(),
  })
  .required();
