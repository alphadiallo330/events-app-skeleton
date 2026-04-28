const express = require("express");
const router = express.Router();
const { fetchRecommendations } = require("../services/recommendationFetcher");

// GET /recommendations - proxy vers laboratoire1
router.get("/", async (req, res) => {
  try {
    const token = req.headers.authorization.replace("Bearer ", "");
    const results = await fetchRecommendations(token);
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;