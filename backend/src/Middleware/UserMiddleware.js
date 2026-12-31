import User from "../models/User.js";
import jwt from "jsonwebtoken";
import logger from "../config/logger.js";

const middleware = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const decoded = jwt.verify(token, process.env.KEY);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }
    const newUser = {
      id: user._id,
      email: user.email,
    };
    req.user = newUser;

    return next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    logger.error({ err: error }, "Error in user middleware");

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export default middleware;