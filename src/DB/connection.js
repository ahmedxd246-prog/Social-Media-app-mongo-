import mongoose from "mongoose";
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("Connected Successfully to Database");
  } catch (error) {
    console.log("Unable to connect to Database");
  }
};
export default connectDB;
