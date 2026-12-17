import { Router } from "express";
import multer from "multer";
import {
  validateLoginUser,
  validateRegisterUser,
  validateRegisterSeller,
  validateCompleteSellerRegistration,
  validateForgotPassword,
} from "../validator/auth.validator.js";
import {
  register,
  registerSeller,
  completeSellerRegistration,
  login,
  adminLogin,
  logout,
  forgotPassword,
  googleCallback,
  getMe,
  updateProfile,
  lookupPincode,
} from "../controllers/auth.controller.js";
import passport from "passport";
import { config } from "../config/config.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only JPG, PNG, and WEBP image files are allowed for ID proof",
        ),
      );
    }
  },
});

function handleIdProofUpload(req, res, next) {
  upload.single("idProof")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "ID proof image must be 5 MB or smaller"
          : err.message || "Invalid ID proof upload";
      return res.status(400).json({ success: false, message });
    }
    next();
  });
}

const router = Router();

router.post("/register", validateRegisterUser, register);
router.post(
  "/register-seller",
  handleIdProofUpload,
  validateRegisterSeller,
  registerSeller,
);
router.post(
  "/seller/complete-registration",
  authenticateUser,
  handleIdProofUpload,
  validateCompleteSellerRegistration,
  completeSellerRegistration,
);
router.post("/login", validateLoginUser, login);
router.post("/admin/login", validateLoginUser, adminLogin);
router.post("/forgot-password", validateForgotPassword, forgotPassword);
router.post("/logout", logout);
router.get("/google", (req, res, next) => {
  const requestedRole = req.query.role;
  const state =
    requestedRole === "seller" || requestedRole === "buyer"
      ? requestedRole
      : "login";
  passport.authenticate("google", {
    scope: ["profile", "email"],
    state,
  })(req, res, next);
});
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect:
      config.NODE_ENV === "development"
        ? "http://localhost:5173/login"
        : "/login",
  }),
  googleCallback,
);

router.get("/pincode/:pincode", lookupPincode);
router.get("/me", authenticateUser, getMe);
router.put("/profile", authenticateUser, updateProfile);
export default router;
