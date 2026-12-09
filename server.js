import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import { seedIfEmpty } from "./seed/seedProducts.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "5mb" }));

if (!process.env.VERCEL) {
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));
}

// Shared connection promise so concurrent serverless cold-start requests wait cleanly
let dbInitPromise = null;
async function ensureDatabaseReady() {
  if (mongoose.connection.readyState === 1) return true;
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      const ok = await connectDB();
      if (ok) {
        await seedIfEmpty();
      }
      return ok;
    })().finally(() => {
      dbInitPromise = null;
    });
  }
  return dbInitPromise;
}

app.use(async (req, res, next) => {
  await ensureDatabaseReady();
  next();
});

app.get("/", (req, res) => {
  res.json({
    name: "VoltEdge Smart Gadgets API",
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/upload", uploadRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error", error: err.message });
});

if (!process.env.VERCEL) {
  ensureDatabaseReady().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Smart Gadgets API running at http://localhost:${PORT}`);
    });
  });
}

export default app;
