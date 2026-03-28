import { Router } from "express";
import { Validation } from "../../Middlewares/validation.middleware.js";
import { allowTo, authentication } from "../../Middlewares/auth.middleware.js";
import asyncHandler from "../../utils/ErrorHandler/asyncHandler.js";
import * as postServices from "./post.service.js";
import * as postValidation from "./post.validation.js";
import commentRouter from "../Comments/comment.controller.js";
import {
  fileValidation,
  upload,
} from "../../utils/fileUploading/multerUpload.js";

const router = Router();

router.use("/:postId/comment", commentRouter);

router.get("/", authentication(), asyncHandler(postServices.getAllPosts));

router.get(
  "/active",
  authentication(),
  allowTo(["admin", "user"]),
  asyncHandler(postServices.getActivePosts)
);

router.get(
  "/freezed",
  authentication(),
  allowTo(["admin"]),
  asyncHandler(postServices.getFreezedPosts)
);

router.get(
  "/:postId",
  authentication(),
  allowTo(["admin", "user"]),
  asyncHandler(postServices.getSinglePost)
);

router.post(
  "/add",
  authentication(),
  allowTo(["user"]),
  upload(fileValidation.images, "uploads/posts").array("images", 10),
  Validation(postValidation.addPostSchema),
  asyncHandler(postServices.addPost)
);

router.put(
  "/update/:postId",
  authentication(),
  allowTo(["user"]),
  upload(fileValidation.images, "uploads/posts").array("images", 10),
  Validation(postValidation.updatePostSchema),
  asyncHandler(postServices.updatePost)
);

router.delete(
  "/delete/:postId",
  authentication(),
  allowTo(["admin", "user"]),
  Validation(postValidation.deletePostSchema),
  asyncHandler(postServices.softDeletePost)
);

router.patch(
  "/restore/:postId",
  authentication(),
  allowTo(["admin", "user"]),
  Validation(postValidation.resotrePostSchema),
  asyncHandler(postServices.restorePost)
);

router.patch(
  "/likeAndUnlike/:postId",
  authentication(),
  allowTo(["user"]),
  Validation(postValidation.likeAndUnlikeSchema),
  asyncHandler(postServices.likeAndUnlikePost)
);

export default router;
