import express from "express";
import { registerUser, loginUser } from "../controllers/authController.js";
import middleware from "../Middleware/UserMiddleware.js";
import { loginIpLimiter, signupIpLimiter, loginIpAccountLimiter } from "../Middleware/rateLimiter.js";
import logger from "../config/logger.js";

const router = express.Router();

router.post("/signup", signupIpLimiter, registerUser);

router.post("/login", loginIpLimiter, loginIpAccountLimiter, loginUser);

router.get("/verify", middleware, (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
});

router.post("/logout", (req, res) => {
  const requestOrigin = req.get("origin");

  const trustedOrigins = (process.env.TRUSTED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  const sameOrigin = `${req.protocol}://${req.get("host")}`;

  if (
    requestOrigin &&
    requestOrigin !== sameOrigin &&
    !trustedOrigins.includes(requestOrigin)
  ) {
    return res.status(403).json({
      success: false,
      message: "Forbidden origin",
    });
  }
  const isProduction = process.env.NODE_ENV === "production";

  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  });

  logger.info("User logged out successfully");

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

export default router;
