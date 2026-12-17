import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import { uploadFile } from "../services/storage.service.js";
import {
  lookupIndianPincode,
  validateAndNormalizeAddress,
} from "../services/pincode.service.js";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
};

function normalizeBankDetails(raw) {
  if (!raw) {
    return { bankName: "", bankNumber: "", ifscCode: "" };
  }
  if (typeof raw === "string") {
    return { bankName: raw.trim(), bankNumber: "", ifscCode: "" };
  }
  return {
    bankName: String(raw.bankName || "").trim(),
    bankNumber: String(raw.bankNumber || "").trim(),
    ifscCode: String(raw.ifscCode || "").trim().toUpperCase(),
  };
}

function formatUserResponse(user) {
  return {
    id: user._id,
    email: user.email,
    contact: user.contact,
    fullname: user.fullname,
    role: user.role,
    sellerStatus: user.sellerStatus,
    idProof: user.idProof || "",
    addresses: user.addresses || [],
    storeName: user.storeName,
    storeDescription: user.storeDescription,
    storeAddress: user.storeAddress,
    bankDetails: normalizeBankDetails(user.bankDetails),
    pickupAddress: user.pickupAddress,
  };
}

function buildEmailRegex(email) {
  const escaped = String(email || "")
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped}$`, "i");
}

async function resolveConflictingUsers({ email, contact, excludeUserId } = {}) {
  const orClauses = [];
  if (email) {
    orClauses.push({ email: buildEmailRegex(email) });
  }
  if (contact) {
    orClauses.push({ contact: String(contact).trim() });
  }
  if (orClauses.length === 0) return { conflict: false };

  const query = excludeUserId
    ? { _id: { $ne: excludeUserId }, $or: orClauses }
    : { $or: orClauses };

  const matches = await userModel.find(query);
  if (matches.length === 0) return { conflict: false };

  const allDeclinedSellers = matches.every(
    (u) => u.role === "seller" && u.sellerStatus === "declined",
  );

  if (allDeclinedSellers) {
    await userModel.deleteMany({
      _id: { $in: matches.map((u) => u._id) },
    });
    return { conflict: false };
  }

  return { conflict: true };
}

function signToken(user) {
  return jwt.sign({ id: user._id }, config.JWT_SECRET, {
    expiresIn: "7d",
  });
}

async function sendTokenResponse(user, res, message) {
  const token = signToken(user);
  res.cookie("token", token, COOKIE_OPTIONS);
  res.status(200).json({
    message,
    success: true,
    user: formatUserResponse(user),
  });
}

export const register = async (req, res) => {
  const { email, contact, password, fullname } = req.body;
  try {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const cleanContact = String(contact || "").trim();

    const { conflict } = await resolveConflictingUsers({
      email: normalizedEmail,
      contact: cleanContact,
    });
    if (conflict) {
      return res
        .status(400)
        .json({ message: "User with this email or contact already exists" });
    }

    const user = await userModel.create({
      email: normalizedEmail,
      contact: cleanContact,
      password,
      fullname: String(fullname || "").trim(),
      role: "buyer",
    });

    await sendTokenResponse(user, res, "User registered successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
    });
  }
};

export const registerSeller = async (req, res) => {
  const { email, contact, password, fullname } = req.body;
  try {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const cleanContact = String(contact || "").trim();

    const { conflict } = await resolveConflictingUsers({
      email: normalizedEmail,
      contact: cleanContact,
    });
    if (conflict) {
      return res
        .status(400)
        .json({ message: "User with this email or contact already exists" });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "ID proof image (JPG, PNG, or WEBP) is required",
      });
    }

    const uploaded = await uploadFile({
      buffer: req.file.buffer,
      fileName: req.file.originalname,
      folder: "snitch/id-proofs",
    });

    await userModel.create({
      email: normalizedEmail,
      contact: cleanContact,
      password,
      fullname: String(fullname || "").trim(),
      role: "seller",
      sellerStatus: "pending",
      idProof: uploaded.url,
    });

    res.clearCookie("token", COOKIE_OPTIONS);
    return res.status(201).json({
      success: true,
      sellerStatus: "pending",
      message: "Your request is still pending, waiting to approve",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const completeSellerRegistration = async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id);
    if (!user || user.role !== "seller" || user.sellerStatus !== "pending") {
      return res.status(403).json({
        success: false,
        message: "Seller registration completion is not applicable to this account",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "ID proof image (JPG, PNG, or WEBP) is required",
      });
    }

    const cleanContact = String(req.body.contact || "").trim();
    const { conflict } = await resolveConflictingUsers({
      contact: cleanContact,
      excludeUserId: user._id,
    });
    if (conflict) {
      return res.status(400).json({
        success: false,
        message: "Contact number is already associated with another account",
      });
    }

    const uploaded = await uploadFile({
      buffer: req.file.buffer,
      fileName: req.file.originalname,
      folder: "snitch/id-proofs",
    });

    user.contact = cleanContact;
    user.idProof = uploaded.url;
    user.sellerStatus = "pending";
    await user.save();

    res.clearCookie("token", COOKIE_OPTIONS);
    return res.status(200).json({
      success: true,
      sellerStatus: "pending",
      message: "Your request is still pending, waiting to approve",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email: buildEmailRegex(email) });

    if (!user || !user.password) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    if (user.role === "admin") {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (user.role === "seller") {
      if (user.sellerStatus === "pending") {
        if (!user.idProof) {
          const token = signToken(user);
          res.cookie("token", token, COOKIE_OPTIONS);
          return res.status(200).json({
            success: true,
            needsIdProof: true,
            user: formatUserResponse(user),
          });
        }
        res.clearCookie("token", COOKIE_OPTIONS);
        return res.status(403).json({
          success: false,
          sellerStatus: "pending",
          message: "Your request is still pending, waiting to approve",
        });
      }

      if (user.sellerStatus === "declined") {
        res.clearCookie("token", COOKIE_OPTIONS);
        return res.status(403).json({
          success: false,
          sellerStatus: "declined",
          message: "Your seller request was declined",
        });
      }
    }

    await sendTokenResponse(user, res, "User Logged successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const existingToken = req.cookies?.token;
    if (existingToken) {
      try {
        const decoded = jwt.verify(existingToken, config.JWT_SECRET);
        const existingUser = await userModel.findById(decoded.id);
        if (existingUser && existingUser.role !== "admin") {
          return res.status(403).json({
            message: "Access denied. Admin credentials required.",
          });
        }
      } catch {
      }
    }

    const { email, password } = req.body;
    const user = await userModel.findOne({ email });

    if (!user || !user.password) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin credentials required.",
      });
    }

    await sendTokenResponse(user, res, "Admin logged in successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const logout = async (_req, res) => {
  res.clearCookie("token", COOKIE_OPTIONS);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const forgotPassword = async (req, res) => {
  try {
    const { email, fullname, newPassword } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedFullname = String(fullname || "").trim().toLowerCase();

    if (
      !normalizedEmail ||
      !normalizedFullname ||
      !newPassword ||
      String(newPassword).length < 6
    ) {
      return res.status(400).json({
        message:
          "Valid email, registered full name, and a password of at least 6 characters are required.",
      });
    }

    const escapedEmail = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await userModel.findOne({
      email: new RegExp(`^${escapedEmail}$`, "i"),
    });

    if (
      !user ||
      user.role === "admin" ||
      String(user.fullname || "").trim().toLowerCase() !== normalizedFullname
    ) {
      return res.status(400).json({
        message: "Email and registered full name do not match.",
      });
    }

    if (user.googleId && !user.password) {
      return res.status(400).json({
        message:
          "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      message: "Password updated successfully. You can now sign in.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const googleCallback = async (req, res) => {
  const frontendBase =
    config.NODE_ENV === "development" ? "http://localhost:5173" : "";

  try {
    const { id, displayName, emails } = req.user;
    const email = String(emails?.[0]?.value || "")
      .trim()
      .toLowerCase();
    const intent = req.query.state || "login";

    let user = await userModel.findOne({ email: buildEmailRegex(email) });

    if (user && user.role === "admin") {
      res.clearCookie("token", COOKIE_OPTIONS);
      return res.redirect(`${frontendBase}/login?error=invalid`);
    }

    if (
      user &&
      user.role === "seller" &&
      user.sellerStatus === "declined"
    ) {
      if (intent === "seller" || intent === "buyer") {
        await userModel.findByIdAndDelete(user._id);
        user = null;
      } else {
        res.clearCookie("token", COOKIE_OPTIONS);
        return res.redirect(`${frontendBase}/seller-status?status=declined`);
      }
    }

    if (!user) {
      if (intent === "seller") {
        user = await userModel.create({
          email,
          googleId: id,
          fullname: displayName,
          role: "seller",
          sellerStatus: "pending",
          idProof: "",
        });
        res.cookie("token", signToken(user), COOKIE_OPTIONS);
        return res.redirect(`${frontendBase}/seller-complete-registration`);
      }

      user = await userModel.create({
        email,
        googleId: id,
        fullname: displayName,
        role: "buyer",
      });
      res.cookie("token", signToken(user), COOKIE_OPTIONS);
      return res.redirect(`${frontendBase}/`);
    }

    if (user.role === "buyer") {
      res.cookie("token", signToken(user), COOKIE_OPTIONS);
      return res.redirect(`${frontendBase}/`);
    }

    if (user.role === "seller") {
      if (user.sellerStatus === "pending" && !user.idProof) {
        res.cookie("token", signToken(user), COOKIE_OPTIONS);
        return res.redirect(`${frontendBase}/seller-complete-registration`);
      }
      if (user.sellerStatus === "pending" && user.idProof) {
        res.clearCookie("token", COOKIE_OPTIONS);
        return res.redirect(`${frontendBase}/seller-status?status=pending`);
      }
      res.cookie("token", signToken(user), COOKIE_OPTIONS);
      return res.redirect(`${frontendBase}/seller/dashboard`);
    }

    res.clearCookie("token", COOKIE_OPTIONS);
    return res.redirect(`${frontendBase}/login`);
  } catch (error) {
    console.log(error);
    res.clearCookie("token", COOKIE_OPTIONS);
    return res.redirect(`${frontendBase}/login?error=google`);
  }
};

export const lookupPincode = async (req, res) => {
  try {
    const data = lookupIndianPincode(req.params.pincode);
    if (!data) {
      return res.status(400).json({
        success: false,
        message: "Invalid Indian pincode",
      });
    }

    return res.status(200).json({
      success: true,
      pincode: data.pincode,
      city: data.city,
      state: data.state,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getMe = async (req, res) => {
  const user = req.user;

  res.status(200).json({
    message: "User fetched successfully",
    success: true,
    user: formatUserResponse(user),
  });
};

export const updateProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const {
      fullname,
      contact,
      addresses,
      storeName,
      storeDescription,
      storeAddress,
      bankDetails,
      pickupAddress,
    } = req.body;

    if (fullname !== undefined) user.fullname = String(fullname).trim();
    if (contact !== undefined) {
      const normalizedContact = String(contact).replace(/[\s-]+/g, "").trim();
      if (normalizedContact && !/^\d{10}$/.test(normalizedContact)) {
        return res.status(400).json({
          success: false,
          message: "Contact number must be a valid 10-digit number",
        });
      }
      user.contact = normalizedContact;
    }

    if (user.role === "buyer" && addresses !== undefined) {
      if (!Array.isArray(addresses)) {
        return res.status(400).json({
          success: false,
          message: "Addresses must be an array",
        });
      }

      const existingById = new Map(
        (user.addresses || []).map((existing) => [
          String(existing._id),
          existing,
        ]),
      );

      const sanitized = [];
      for (const addr of addresses) {
        const incomingId = addr?._id ? String(addr._id) : "";
        const existing = incomingId ? existingById.get(incomingId) : null;

        const isUnchangedExisting =
          Boolean(existing) &&
          String(existing.fullName || "").trim() ===
            String(addr?.fullName || "").trim() &&
          String(existing.phone || "").trim() ===
            String(addr?.phone || "").trim() &&
          String(existing.street || "").trim() ===
            String(addr?.street || "").trim() &&
          String(existing.city || "").trim() ===
            String(addr?.city || "").trim() &&
          String(existing.state || "").trim() ===
            String(addr?.state || "").trim() &&
          String(existing.pincode || "").trim() ===
            String(addr?.pincode || "").trim();

        if (isUnchangedExisting) {
          sanitized.push({
            _id: existing._id,
            fullName: existing.fullName,
            phone: existing.phone,
            street: existing.street,
            city: existing.city,
            state: existing.state,
            pincode: existing.pincode,
            isDefault: Boolean(addr?.isDefault),
          });
          continue;
        }

        const result = validateAndNormalizeAddress(addr);
        if (!result.valid) {
          return res.status(400).json({
            success: false,
            message: result.message,
          });
        }
        sanitized.push(result.address);
      }

      if (sanitized.length > 0) {
        const lastDefaultIdx = sanitized.findLastIndex((a) => a.isDefault);
        const activeIdx = lastDefaultIdx >= 0 ? lastDefaultIdx : 0;
        sanitized.forEach((a, idx) => {
          a.isDefault = idx === activeIdx;
        });
      }

      user.addresses = sanitized;
    }

    if (user.role === "seller") {
      if (storeName !== undefined) user.storeName = storeName;
      if (storeDescription !== undefined) user.storeDescription = storeDescription;
      if (storeAddress !== undefined) user.storeAddress = storeAddress;
      if (bankDetails !== undefined) {
        user.bankDetails = normalizeBankDetails(bankDetails);
      }
      if (pickupAddress !== undefined) user.pickupAddress = pickupAddress;
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      success: true,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error", success: false });
  }
};
