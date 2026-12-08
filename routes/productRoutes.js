import express from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { requireOwnerAuth } from "../middleware/auth.js";

const router = express.Router();

function ensureDbConnected(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      message:
        "Database not connected. Please set your MongoDB username & password in backend/.env.",
    });
    return false;
  }
  return true;
}

/**
 * GET /api/products
 * Public: list products with optional category & search query filters.
 */
router.get("/", async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products", error: error.message });
  }
});

/**
 * GET /api/products/:id
 * Public: get single product details.
 */
router.get("/:id", async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: "Invalid product ID", error: error.message });
  }
});

/**
 * POST /api/products
 * Owner only: add a new smart gadget product.
 */
router.post("/", requireOwnerAuth, async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const { name, description, price, originalPrice, category, image, stock, featured, specs } =
      req.body;

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      category,
      image,
      stock: stock !== undefined ? Number(stock) : 10,
      featured: Boolean(featured),
      specs: Array.isArray(specs)
        ? specs
        : typeof specs === "string" && specs.trim()
        ? specs.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: "Failed to create product", error: error.message });
  }
});

/**
 * PUT /api/products/:id
 * Owner only: update an existing product.
 */
router.put("/:id", requireOwnerAuth, async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const { name, description, price, originalPrice, category, image, stock, featured, specs } =
      req.body;

    const updates = {
      name,
      description,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      category,
      image,
      stock: Number(stock),
      featured: Boolean(featured),
      specs: Array.isArray(specs)
        ? specs
        : typeof specs === "string" && specs.trim()
        ? specs.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    };

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ message: "Failed to update product", error: error.message });
  }
});

/**
 * DELETE /api/products/:id
 * Owner only: delete a product.
 */
router.delete("/:id", requireOwnerAuth, async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete product", error: error.message });
  }
});

export default router;
