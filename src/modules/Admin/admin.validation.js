import joi from "joi";
import { isValidObjectID } from "../../Middlewares/validation.middleware.js";
import { roletypes } from "../../DB/Models/user.model.js";

export const changeRoleSchema = joi
  .object({
    userId: joi.custom(isValidObjectID).required(),
    role: joi
      .string()
      .valid(...Object.values(roletypes))
      .required(),
  })
  .required();
