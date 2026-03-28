import joi from "joi";
import { Types } from "mongoose";
import { gendertypes } from "../DB/Models/user.model.js";

export const isValidObjectID = (value, helper) => {
  return Types.ObjectId.isValid(value) ? true : helper.message("In-valid Id");
};

export const generalfields = {
  UserName: joi.string().min(3).max(30),
  email: joi.string().email({
    minDomainSegments: 2,
    maxDomainSegments: 2,
    tlds: { allow: ["com", "net"] },
  }),
  password: joi.string(),
  confirmPassword: joi.string().valid(joi.ref("password")),
  phone: joi.string(),
  otp: joi.string(),
  id: joi.string().custom(isValidObjectID),
  gender: joi.string().valid(...Object.values(gendertypes)),
  DOB: joi.string(),
  address: joi.string(),

  fileObject: {
    fieldname: joi.string().valid("images").required(),
    originalname: joi.string().required(),
    encoding: joi.string().required(),
    mimetype: joi.string().required(),
    size: joi.number().required(),
    destination: joi.string().required(),
    filename: joi.string().required(),
    path: joi.string().required(),
  },
};

export const Validation = (schema) => {
  return (req, res, next) => {
    const data = { ...req.body, ...req.params, ...req.query };

    if (req.file || req.files?.length) {
      data.file = req.file || req.files;
    }
    const results = schema.validate(data, { abortEarly: false });
    if (results.error) {
      const errorMessages = results.error.details.map((obj) => obj.message);
      return next(new Error(errorMessages), { cause: 400 });
    }
    return next();
  };
};
