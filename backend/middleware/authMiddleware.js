const axios = require("axios");

async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token manquant" });
  }

  try {
    const response = await axios.get("http://localhost:5003/auth/verify", {
      headers: { Authorization: authHeader },
    });
    req.user = response.data;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token invalide" });
  }
}

module.exports = authMiddleware;