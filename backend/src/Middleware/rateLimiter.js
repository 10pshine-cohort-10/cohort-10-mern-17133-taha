import { rateLimit, ipKeyGenerator } from "express-rate-limit";

// Limit login attempts per IP
export const loginIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

// Limit login attempts per IP + account
export const loginIpAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => {
    const email = req.body?.email;

    if (typeof email === "string" && email.trim()) {
      return `${ipKeyGenerator(req.ip)}:${email.trim().toLowerCase()}`;
    }

    return ipKeyGenerator(req.ip);
  },
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

// Limit login attempts per account, regardless of IP
export const loginAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => {
    const email = req.body?.email;

    if (typeof email === "string" && email.trim()) {
      return `account:${email.trim().toLowerCase()}`;
    }

    return `ip:${ipKeyGenerator(req.ip)}`;
  },
  message: {
    success: false,
    message:
      "Too many login attempts for this account. Please try again later.",
  },
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

// Limit signup attempts per IP
export const signupIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    success: false,
    message: "Too many signup attempts. Please try again later.",
  },
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

export const noteWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: {
    success: false,
    message: "Too many note requests. Please try again later.",
  },
  standardHeaders: "draft-7",
  legacyHeaders: false,
});