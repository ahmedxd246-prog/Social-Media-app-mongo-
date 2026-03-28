import mongoose, { Schema, Types } from "mongoose";

const commentSchema = new Schema(
  {
    content: {
      type: String,
      minLength: 1,
      maxLength: 5000,
      required: function () {
        return this.image ? false : true;
      },
    },

    image: String,
    createdBy: { type: Types.ObjectId, ref: "User", required: true },
    postId: { type: Types.ObjectId, ref: "Post", required: true },
    likes: [{ type: Types.ObjectId, ref: "User" }],
    parentComment: { type: Types.ObjectId, ref: "Comment" },
    deletedBy: { type: Types.ObjectId, ref: "User" },
    isDeleted: { type: Boolean, default: false },
  },

  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

commentSchema.post("findOneAndUpdate", async function (doc, next) {
  if (!doc) return next();

  await doc.constructor.updateMany(
    { parentComment: doc._id },
    {
      isDeleted: true,
      deletedBy: doc.deletedBy,
    }
  );

  next();
});

commentSchema.virtual("replies", {
  ref: "Comment",
  foreignField: "parentComment",
  localField: "_id",
  justOne: false,
});
const commentModel = mongoose.model("Comment", commentSchema);

export default commentModel;
