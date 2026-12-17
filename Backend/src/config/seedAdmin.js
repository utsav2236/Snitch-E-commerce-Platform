import mongoose from "mongoose";
import { config } from "./config.js";
import userModel from "../models/user.model.js";
import categoryModel from "../models/category.model.js";

const STARTER_CATEGORIES = [
  "Shirts",
  "T-Shirts",
  "Trousers",
  "Jackets",
  "Co-ords",
];

const seedAdminAndCategories = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log("Connected to MongoDB");

    const existingAdmin = await userModel.findOne({ email: "admin@snitch.com" });
    if (existingAdmin) {
      console.log("Default admin already exists:", existingAdmin.email);
    } else {
      const admin = await userModel.create({
        fullname: "SNITCH Admin",
        email: "admin@snitch.com",
        password: "Admin@123",
        role: "admin",
      });
      console.log("Default admin seeded:", admin.email);
    }

    const categoryCount = await categoryModel.countDocuments();
    if (categoryCount > 0) {
      console.log(`Categories already exist (${categoryCount}), skipping seed`);
    } else {
      await categoryModel.insertMany(
        STARTER_CATEGORIES.map((name) => ({ name })),
      );
      console.log("Starter categories seeded:", STARTER_CATEGORIES.join(", "));
    }

    await mongoose.disconnect();
    console.log("Seeding completed");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedAdminAndCategories();
