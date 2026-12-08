import mongoose from "mongoose";
import env from "./env.js";

const connectDB = async () => {
  try {
 await mongoose.connect(process.env.MONGO_URI, {
  dbName: "SkillSwap",
});

    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.log("MongoDB Error:", error.message);
    process.exit(1);
  }
};

export default connectDB;