import jwt from "jsonwebtoken";

/**
 * Middleware to verify owner JWT token on protected admin routes.
 */
export function requireOwnerAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: Owner login required." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const secret = process.env.JWT_SECRET || "smart_gadgets_owner_secret_2026";
    const decoded = jwt.verify(token, secret);
    if (decoded.role !== "owner") {
      return res.status(403).json({ message: "Forbidden: Owner access only." });
    }
    req.owner = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Session expired or invalid token. Please log in again." });
  }
}
