import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const addressSchema = new mongoose.Schema(
  {
    fullName: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true },
);

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    contact: {
      type: String,
      required: false,
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
    },
    fullname: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["buyer", "seller", "admin"],
      default: "buyer",
    },
    sellerStatus: {
      type: String,
      enum: ["pending", "approved", "declined"],
    },
    idProof: {
      type: String,
      default: "",
    },
    googleId: {
      type: String,
    },
    addresses: [addressSchema],
    storeName: String,
    storeDescription: String,
    storeAddress: String,
    bankDetails: mongoose.Schema.Types.Mixed,
    pickupAddress: String,
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const hash = await bcrypt.hash(this.password, 10);
  this.password = hash;
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

const userModel = mongoose.model("user", userSchema);
export default userModel;
