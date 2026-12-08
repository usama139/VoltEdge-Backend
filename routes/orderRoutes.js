import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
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

function generateOrderNumber() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `SG-${randomDigits}`;
}

/**
 * POST /api/orders
 * Public: place a Cash on Delivery order from the checkout form.
 */
router.post("/", async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const { customer, items, paymentMethod } = req.body;

    if (!customer || !customer.fullName || !customer.phone || !customer.address || !customer.city) {
      return res.status(400).json({
        message: "Please fill in all required delivery fields (Name, Phone, Address, City).",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }

    // Validate items against database prices & stock
    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const dbProduct = await Product.findById(item.productId || item._id || item.product);

      if (!dbProduct) {
        return res.status(404).json({
          message: `Product "${item.name || "Unknown"}" is no longer available.`,
        });
      }

      if (dbProduct.stock < qty) {
        return res.status(400).json({
          message: `Only ${dbProduct.stock} unit(s) left for "${dbProduct.name}".`,
        });
      }

      verifiedItems.push({
        product: dbProduct._id,
        name: dbProduct.name,
        price: dbProduct.price,
        quantity: qty,
        image: dbProduct.image,
      });

      totalAmount += dbProduct.price * qty;
    }

    // Decrement stock
    for (const item of verifiedItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
        email: customer.email ? customer.email.trim() : "",
        address: customer.address.trim(),
        city: customer.city.trim(),
        notes: customer.notes ? customer.notes.trim() : "",
      },
      items: verifiedItems,
      totalAmount,
      paymentMethod: paymentMethod === "Cash on Delivery" ? "Cash on Delivery" : "Cash on Delivery",
      status: "Pending",
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: "Failed to place order", error: error.message });
  }
});

/**
 * GET /api/orders
 * Owner only: list all customer orders, newest first.
 */
router.get("/", requireOwnerAuth, async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const { status } = req.query;
    const filter = status && status !== "All" ? { status } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
});

/**
 * PATCH /api/orders/:id/status
 * Owner only: update order fulfillment status.
 */
router.patch("/:id/status", requireOwnerAuth, async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const { status } = req.body;
    const allowed = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({ message: "Failed to update order status", error: error.message });
  }
});

/**
 * DELETE /api/orders/:id
 * Owner only: delete an order record.
 */
router.delete("/:id", requireOwnerAuth, async (req, res) => {
  if (!ensureDbConnected(res)) return;

  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json({ message: "Order deleted", id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete order", error: error.message });
  }
});

export default router;
