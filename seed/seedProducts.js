import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { connectDB } from "../config/db.js";

dotenv.config();

export const SAMPLE_PRODUCTS = [
  {
    name: "VoltWatch Ultra AMOLED",
    description:
      "1.96-inch Always-On AMOLED smartwatch with Bluetooth calling, heart rate & SpO2 tracking, 100+ sports modes, and 10-day battery life.",
    price: 8999,
    originalPrice: 11500,
    category: "Smartwatches",
    image:
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80",
    stock: 18,
    featured: true,
    specs: ["AMOLED 1.96\"", "IP68 Waterproof", "Bluetooth Calling", "10-Day Battery"],
  },
  {
    name: "AeroBuds Pro ANC",
    description:
      "Active Noise Cancelling wireless earbuds with spatial audio, 4-mic ENC for crystal-clear calls, and 36-hour USB-C charging case.",
    price: 5499,
    originalPrice: 6999,
    category: "Audio & Earbuds",
    image:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
    stock: 25,
    featured: true,
    specs: ["38dB ANC", "Bluetooth 5.3", "36H Playtime", "Fast Charge"],
  },
  {
    name: "LumiSense Smart Desk Lamp",
    description:
      "App & voice-controlled RGBWW smart desk lamp with wireless Qi charging pad, auto-dimming ambient sensor, and study timer.",
    price: 4299,
    originalPrice: 5200,
    category: "Smart Home",
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    stock: 14,
    featured: false,
    specs: ["15W Qi Charger", "Wi-Fi + Alexa", "Eye-Care LED", "Touch Dimmer"],
  },
  {
    name: "PulseRing Smart Health Tracker",
    description:
      "Ultra-light titanium smart ring that tracks sleep stages, heart rate, recovery score, and daily steps without a bulky screen.",
    price: 12499,
    originalPrice: 14999,
    category: "Wearables & Health",
    image:
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80",
    stock: 9,
    featured: true,
    specs: ["Titanium Body", "7-Day Battery", "Sleep & HRV", "5ATM Water Resistant"],
  },
  {
    name: "SnapMag 3-in-1 Foldable Charger",
    description:
      "Magnetic foldable travel charging station for smartphone, smartwatch, and earbuds simultaneously with 20W PD adapter included.",
    price: 3899,
    originalPrice: 4800,
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1586816879360-004f5b0c51e5?auto=format&fit=crop&w=800&q=80",
    stock: 30,
    featured: false,
    specs: ["MagSafe Compatible", "3-in-1 Charging", "Foldable Travel Design", "USB-C"],
  },
  {
    name: "GuardCam 360 Wi-Fi Security Camera",
    description:
      "2K QHD indoor smart camera with AI motion tracking, infrared night vision, two-way audio, and microSD + cloud alerts.",
    price: 6299,
    originalPrice: 7800,
    category: "Smart Home",
    image:
      "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80",
    stock: 12,
    featured: false,
    specs: ["2K QHD Video", "360° Pan/Tilt", "Night Vision", "Two-Way Audio"],
  },
  {
    name: "BassCore Mini Portable Speaker",
    description:
      "Pocket-sized IPX7 waterproof Bluetooth speaker with deep passive radiator bass, TWS stereo pairing, and 15-hour battery.",
    price: 3499,
    originalPrice: 4300,
    category: "Audio & Earbuds",
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
    stock: 22,
    featured: false,
    specs: ["15W Output", "IPX7 Waterproof", "15H Battery", "TWS Stereo"],
  },
  {
    name: "PowerBrick 20000mAh 65W PD",
    description:
      "High-capacity digital display power bank capable of fast-charging laptops, tablets, and phones via dual USB-C PD ports.",
    price: 7499,
    originalPrice: 8999,
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80",
    stock: 16,
    featured: true,
    specs: ["65W Laptop Fast Charge", "20000mAh", "Smart LED Display", "Dual USB-C"],
  },
];

/**
 * Seeds sample smart gadgets if the products collection is empty.
 */
export async function seedIfEmpty() {
  if (mongoose.connection.readyState !== 1) return;
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(SAMPLE_PRODUCTS);
    console.log(`🌱 Seeded ${SAMPLE_PRODUCTS.length} sample smart gadgets.`);
  }
}

// Allow running directly via `npm run seed`
if (process.argv[1] && process.argv[1].endsWith("seedProducts.js")) {
  connectDB().then(async (connected) => {
    if (!connected) process.exit(1);
    await seedIfEmpty();
    await mongoose.disconnect();
    process.exit(0);
  });
}
