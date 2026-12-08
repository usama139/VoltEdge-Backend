import mongoose from "mongoose";

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Exits gracefully with a clear message if credentials are still placeholders.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri || uri.includes("<db_username>") || uri.includes("<db_password>")) {
    console.warn(
      "⚠️  MONGO_URI still contains placeholder credentials (<db_username>/<db_password>).\n" +
        "   Update backend/.env with your MongoDB Atlas username and password to persist data."
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    return false;
  }
}
