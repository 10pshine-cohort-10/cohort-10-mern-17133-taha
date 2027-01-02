import bcrypt from "bcrypt";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import logger from "../config/logger.js";

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  maxAge: 30 * 60 * 1000, //easy notation to change
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

export async function registerUser(req, res) {
  try {
    const { name, email, password } = req.body ?? {};

    // Input Validation
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (user) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashPassword,
    });

    await newUser.save();
    logger.info({ userId: newUser._id }, "User registered successfully");

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
    });
  } catch (error) {
    // Handle duplicate email race conditions
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    logger.error({ err: error }, "Error in signup controller");

    return res.status(500).json({
      success: false,
      message: "Error adding user",
    });
  }
}

export async function loginUser(req, res) {
  try {
    const { email, password } = req.body ?? {};

    // Input Validation
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const checkPassword = await bcrypt.compare(password, user.password);

    if (!checkPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign({ id: user._id }, process.env.KEY, {
      expiresIn: "30m",
    });

    res.cookie("token", token, cookieOptions);

    logger.info({ userId: user._id }, "User logged in successfully");

    return res.status(200).json({
      success: true,
      user: {
        name: user.name,
        id: user._id,
      },
      message: "Logged in successfully",
    });
  } catch (error) {
    logger.error({ err: error }, "Error in login controller");

    return res.status(500).json({
      success: false,
      message: "Error in login",
    });
  }
}
