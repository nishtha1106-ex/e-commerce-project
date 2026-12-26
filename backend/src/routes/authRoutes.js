import express from "express";

import { register, login } from "../controllers/authController.js";

import { validate } from "../middlewares/validateMiddleware.js";

import { registerSchema, loginSchema } from "../validators/authValidator.js";

import { authLimiter } from "../middlewares/rateLimitMiddleware.js";

import { getMyProfile, changePassword, refreshAccessToken, logoutUser, forgotPassword, resetPassword } from "../controllers/authController.js";

import { protect } from "../middlewares/authMiddleware.js";

import { changePasswordSchema, refreshTokenSchema } from "../validators/passwordValidator.js";

const router = express.Router();

router.post("/register", authLimiter, validate(registerSchema), register);

router.post("/login", authLimiter, validate(loginSchema), login);

router.get("/profile", protect, getMyProfile);

router.put("/change-password", protect, validate(changePasswordSchema), changePassword);

router.post("/refresh-token", validate(refreshTokenSchema), refreshAccessToken);

router.post("/forgot-password", validate(forgotPassword), forgotPassword);

router.post("/reset-password", validate(resetPassword), resetPassword);

router.post("/logout", protect, validate(logoutUser), logoutUser);



export default router;