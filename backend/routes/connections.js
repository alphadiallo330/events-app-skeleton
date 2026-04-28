const express = require("express");
const router = express.Router();
const { fetchNetwork } = require("../services/networkFetcher");

// GET /connections
router.get("/", async (req, res) => {
  try {
    const token = req.headers.authorization.replace("Bearer ", "");
    const results = await fetchNetwork(req.user.userId, token);
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;