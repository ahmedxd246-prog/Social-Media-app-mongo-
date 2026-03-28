import mongoose, { model, Types } from "mongoose";
export const gendertypes = {
  male: "male",
  female: "female",
};
export const roletypes = {
  admin: "admin",
  user: "user",
};
const UserSchema = mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
      trim: true,
      minLength: [3, "User name must be at least 3 charchters long"],
      maxLength: [30, "USer name must be at most 30 charchters long"],
    },
    email: {
      type: String,
      trim: true,
      unique: true,
      lowercase: true,
      required: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "please add avalid email",
      ],
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
    },
    address: String,
    DOB: Date,
    image: String,
    coverImages: [String],
    gender: {
      type: String,
      enum: Object.values(gendertypes),
      default: gendertypes.male,
    },
    role: {
      type: String,
      enum: Object.values(roletypes),
      default: roletypes.user,
    },
    confirmEmail: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    changecredentials: Date,
    confirmEmailOtp: String,
    forgetPasswordOtp: String,
    tempEmail: String,
    tempEmailOtp: String,
    tempPassword: String,
    viewers: [
      {
        userId: { type: Types.ObjectId, ref: "User" },
        time: Date,
        totalUserViews: { type: Number, default: 0 },
      },
    ],
  },
  { timeStamps: true }
);
export const UserModel = mongoose.models.User || model("User", UserSchema);
