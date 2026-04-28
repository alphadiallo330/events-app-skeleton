const express = require("express");
const router = express.Router();
const { getEventsByUser } = require("../services/eventService");

// GET /users/:userId/events - endpoint inter-app
router.get("/:userId/events", async (req, res) => {
  try {
    const results = await getEventsByUser(req.params.userId);
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;