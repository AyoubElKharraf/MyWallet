import jwt from "jsonwebtoken";

export function jwtAuth(req, res, next) {
  const h = req.headers.authorization;
  if (!h?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET missing");
    }
    req.user = jwt.verify(h.slice(7), secret);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
