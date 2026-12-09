import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { requireOwnerAuth } from "../middleware/auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isVercel = Boolean(process.env.VERCEL);

let storage;
if (isVercel) {
  // Vercel serverless has a read-only filesystem; store in memory and return a Data URL
  storage = multer.memoryStorage();
} else {
  const uploadsDir = path.join(__dirname, "..", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname) || ".jpg";
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
      cb(null, safeName);
    },
  });
}

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files (JPG, PNG, WEBP, GIF) are allowed."));
    }
  },
});

const router = express.Router();

/**
 * POST /api/upload
 * Owner only: upload a product image from computer.
 */
router.post("/", requireOwnerAuth, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image file uploaded." });
  }

  if (isVercel) {
    const base64 = req.file.buffer.toString("base64");
    return res.status(201).json({
      url: `data:${req.file.mimetype};base64,${base64}`,
    });
  }

  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
  });
});

export default router;
