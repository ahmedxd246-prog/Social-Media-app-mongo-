import connectDB from "./DB/connection.js";
import authRouter from "./modules/Auth/Auth.controller.js";
import userRouter from "./modules/user/user.controller.js";
import postRouter from "./modules/Posts/post.controller.js";
import commentRouter from "./modules/Comments/comment.controller.js";
import adminRouter from "./modules/Admin/admin.controller.js";
import globalErrorHandler from "./utils/ErrorHandler/globalErrorHandler.js";
import notFoundHandler from "./utils/ErrorHandler/notFoundHandler.js";
import morgan from "morgan";
import cors from "cors";
import helmet from "helmet";
const bootstrap = async (app, express) => {
  app.use(
    cors({
      origin: "*",
    })
  );

  app.use(morgan("dev"));

  await connectDB();

  app.use(express.json());

  app.use(helmet());
  app.use("/uploads", express.static("uploads"));

  app.use("/auth", authRouter);

  app.use("/user", userRouter);

  app.use("/post", postRouter);

  app.use("/comment", commentRouter);

  app.use("/admin", adminRouter);

  app.use(/.*/, notFoundHandler);

  app.use(globalErrorHandler);
};
export default bootstrap;
