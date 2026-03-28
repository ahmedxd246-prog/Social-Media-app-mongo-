import mongoose, { Schema, Types } from "mongoose";

const postSchema = new Schema(
  {
    content: {
      type: String,
      trim: true,
      minLength: 2,
      maxLength: 5000,
      required: function () {
        return this.images?.length ? false : true;
      },
    },

    images: [String],

    deletedBy: { type: Types.ObjectId, ref: "User" },

    likes: [{ type: Types.ObjectId, ref: "User" }],

    createdBy: { type: Types.ObjectId, ref: "User", required: true },

    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

postSchema.virtual("comments", {
  ref: "Comment",
  localField: "_id",
  foreignField: "postId",
  justOne: false,
});

const postModel = mongoose.model("Post", postSchema);

export default postModel;
