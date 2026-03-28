import { Router } from "express";
import * as commentServices from "./comment.service.js";
import * as commentValidation from "./comment.validation.js";
import asyncHandler from "../../utils/ErrorHandler/asyncHandler.js";
import { Validation } from "../../Middlewares/validation.middleware.js";
import { allowTo, authentication } from "../../Middlewares/auth.middleware.js";
import {
  fileValidation,
  upload,
} from "../../utils/fileUploading/multerUpload.js";

const router = Router({ mergeParams: true });

router.get(
  "/",
  allowTo(["admin", "user"]),
  Validation(commentValidation.getAllCommentsSchema),
  asyncHandler(commentServices.getAllComments)
);

router.post(
  "/add",
  authentication(),
  allowTo(["user"]),
  upload(fileValidation.images, "uploads/posts/comments").single("images"),
  Validation(commentValidation.addCommentSchema),
  asyncHandler(commentServices.addComment)
);

router.post(
  "/:commentId",
  authentication(),
  allowTo(["user"]),
  upload(fileValidation.images, "uploads/posts/comments/reply").single(
    "images"
  ),
  Validation(commentValidation.addReplySchema),
  asyncHandler(commentServices.addReply)
);

router.put(
  "/update/:commentId",
  authentication(),
  allowTo(["user"]),
  upload(fileValidation.images, "uploads/posts/comments").single("images"),
  Validation(commentValidation.updateCommentSchema),
  asyncHandler(commentServices.updateComment)
);

router.delete(
  "/delete/:commentId",
  authentication(),
  allowTo(["admin", "user"]),
  Validation(commentValidation.softDeleteCommentSchema),
  asyncHandler(commentServices.softDeleteComment)
);

router.patch(
  "/likeAndUnlike/:commentId",
  authentication(),
  allowTo(["user"]),
  Validation(commentValidation.likeAndUnlikeCommentSchema),
  asyncHandler(commentServices.likeAndUnlikeComment)
);

export default router;
