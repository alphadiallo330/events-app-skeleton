const express = require("express");
const router = express.Router();
const {
  createEvent,
  getEventsByCreator,
  getEventById,
  updateEvent,
  deleteEvent,
  addInvitations,
  getInvitationsByEvent,
  getInvitationsByInvitee,
  updateInvitationStatus,
} = require("../services/eventService");

// GET /events - lister mes événements
router.get("/", async (req, res) => {
  try {
    const results = await getEventsByCreator(req.user.userId);
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// IMPORTANT: /invitations/me doit être déclaré AVANT /:id
// sinon Express interprétera "invitations" comme un id

// GET /events/invitations/me - mes invitations reçues
router.get("/invitations/me", async (req, res) => {
  try {
    const results = await getInvitationsByInvitee(req.user.userId);
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /events/invitations/:invitationId - accepter ou refuser une invitation
router.put("/invitations/:invitationId", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Statut invalide" });
    }

    const result = await updateInvitationStatus(
      req.params.invitationId,
      req.user.userId,
      status
    );

    if (result === null) {
      return res.status(404).json({ error: "Invitation introuvable" });
    }

    if (result.unauthorized) {
      return res.status(403).json({ error: "Non autorisé" });
    }

    res.json({ invitation: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /events/:id - détails d'un événement
router.get("/:id", async (req, res) => {
  try {
    const event = await getEventById(req.params.id);
    const invitations = await getInvitationsByEvent(req.params.id);
    res.json({ event, invitations });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /events - créer un événement
router.post("/", async (req, res) => {
  try {
    const { invitees, maxInvitees, ...eventData } = req.body;

    if (invitees && invitees.length > maxInvitees) {
      return res.status(400).json({
        error: "Le nombre d'invités dépasse la limite maximale",
      });
    }

    const event = await createEvent({
      ...eventData,
      maxInvitees,
      creatorId: req.user.userId,
    });

    let invitations = [];
    if (invitees && invitees.length > 0) {
      invitations = await addInvitations(event._id.toString(), invitees);
    }

    res.status(201).json({ event, invitations });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /events/:id - modifier un événement
router.put("/:id", async (req, res) => {
  try {
    const { title, description, date } = req.body;
    const event = await updateEvent(req.params.id, { title, description, date });
    res.json({ event });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /events/:id - supprimer un événement
router.delete("/:id", async (req, res) => {
  try {
    await deleteEvent(req.params.id);
    res.json({ message: "Événement supprimé" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;