import { Router } from "express";
import * as userservice from "./user.service.js";
import { authentication } from "../../Middlewares/auth.middleware.js";
import asyncHandler from "../../utils/ErrorHandler/asyncHandler.js";
import { Validation } from "../../Middlewares/validation.middleware.js";
import * as userValidation from "./user.validation.js";
import {
  fileValidation,
  upload,
} from "../../utils/fileUploading/multerUpload.js";

const router = Router();

router.get(
  "/profile/:profileId",
  Validation(userValidation.shareProfileSchema),
  authentication(),
  asyncHandler(userservice.shareProfile)
);

router.get("/profile", authentication(), asyncHandler(userservice.getProfile));

router.patch(
  "/profile/email",
  Validation(userValidation.updateEmailSchema),
  authentication(),
  asyncHandler(userservice.updateEmail)
);

router.patch(
  "/profile/resetemail",
  Validation(userValidation.resetEmailSchema),
  authentication(),
  asyncHandler(userservice.resetEmail)
);

router.patch(
  "/profile/updatepassword",
  Validation(userValidation.updatePasswordSchema),
  authentication(),
  asyncHandler(userservice.updatePassword)
);

router.patch(
  "/profile/resetpassword",
  Validation(userValidation.resetPasswordSchema),
  authentication(),
  asyncHandler(userservice.resetPassword)
);

router.patch(
  "/profile/updateprofile",
  Validation(userValidation.updateProfileSchema),
  authentication(),
  asyncHandler(userservice.updateProfile)
);

router.post(
  "/profilePicture",
  authentication(),
  upload(fileValidation.images, "uploads/images").single("image"),
  asyncHandler(userservice.uploadImageDisk)
);

router.post(
  "/multipleFiles",
  authentication(),
  upload().array("images", 3),
  asyncHandler(userservice.uploadMultipleImageDisk)
);
export default router;
