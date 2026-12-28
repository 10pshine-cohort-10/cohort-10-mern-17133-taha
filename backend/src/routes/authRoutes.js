import express from "express";
import { registerUser, loginUser } from "../controllers/authController.js";
import middleware from "../Middleware/UserMiddleware.js";
import { loginIpLimiter, loginAccountLimiter, signupIpLimiter, loginIpAccountLimiter } from "../Middleware/rateLimiter.js";

const router = express.Router();

router.post("/signup", signupIpLimiter, registerUser);

router.post("/login", loginIpLimiter, loginIpAccountLimiter, loginAccountLimiter, loginUser);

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

  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

export default router;
