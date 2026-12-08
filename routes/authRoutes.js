import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();

/**
 * POST /api/auth/login
 * Authenticates the store owner using OWNER_PASSWORD from .env.
 */
router.post("/login", (req, res) => {
  const { password } = req.body || {};
  const expectedPassword = process.env.OWNER_PASSWORD || "admin123";

  if (!password || password !== expectedPassword) {
    return res.status(401).json({ message: "Invalid owner password." });
  }

  const secret = process.env.JWT_SECRET || "smart_gadgets_owner_secret_2026";
  const token = jwt.sign({ role: "owner" }, secret, { expiresIn: "7d" });

  res.json({ token, message: "Login successful" });
});

export default router;
