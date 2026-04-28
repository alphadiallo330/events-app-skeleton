const { ObjectId } = require("mongodb");
const connectDB = require("../db");

async function getEventsCollection() {
  const db = await connectDB();
  return db.collection("events");
}

async function getInvitationsCollection() {
  const db = await connectDB();
  return db.collection("invitations");
}

exports.createEvent = async (data) => {
  const events = await getEventsCollection();
  const result = await events.insertOne({ ...data, createdAt: new Date() });
  return events.findOne({ _id: result.insertedId });
};

exports.getEventsByCreator = async (creatorId) => {
  const events = await getEventsCollection();
  const invitations = await getInvitationsCollection();

  // Événements créés par l'utilisateur
  const createdEvents = await events.find({ creatorId }).toArray();
  const createdWithRole = createdEvents.map((e) => ({ ...e, role: "creator" }));

  // Invitations acceptées où l'utilisateur est invité
  const acceptedInvitations = await invitations
    .find({ inviteeId: creatorId, status: "accepted" })
    .toArray();

  const invitedEvents = await Promise.all(
    acceptedInvitations.map(async (inv) => {
      const event = await events.findOne({ _id: new ObjectId(inv.eventId) });
      return event ? { ...event, role: "invitee" } : null;
    })
  );

  const filteredInvitedEvents = invitedEvents.filter(Boolean);

  return [...createdWithRole, ...filteredInvitedEvents];
};

exports.getEventById = async (id) => {
  const events = await getEventsCollection();
  return events.findOne({ _id: new ObjectId(id) });
};

exports.updateEvent = async (id, data) => {
  const events = await getEventsCollection();
  await events.updateOne({ _id: new ObjectId(id) }, { $set: data });
  return events.findOne({ _id: new ObjectId(id) });
};

exports.deleteEvent = async (id) => {
  const events = await getEventsCollection();
  const invitations = await getInvitationsCollection();
  await invitations.deleteMany({ eventId: id });
  await events.deleteOne({ _id: new ObjectId(id) });
};

exports.addInvitations = async (eventId, inviteeIds) => {
  const invitations = await getInvitationsCollection();
  const docs = inviteeIds.map((inviteeId) => ({
    eventId,
    inviteeId,
    status: "pending",
    createdAt: new Date(),
  }));
  await invitations.insertMany(docs);
  return invitations.find({ eventId }).toArray();
};

exports.getInvitationsByEvent = async (eventId) => {
  const invitations = await getInvitationsCollection();
  return invitations.find({ eventId }).toArray();
};

exports.getEventsByUser = async (userId) => {
  const events = await getEventsCollection();
  return events.find({ creatorId: userId }).toArray();
};

exports.getInvitationsByInvitee = async (inviteeId) => {
  const invitations = await getInvitationsCollection();
  const events = await getEventsCollection();

  const userInvitations = await invitations.find({ inviteeId }).toArray();

  const enriched = await Promise.all(
    userInvitations.map(async (inv) => {
      const event = await events.findOne({ _id: new ObjectId(inv.eventId) });
      return { ...inv, event: event || null };
    })
  );

  return enriched;
};

exports.updateInvitationStatus = async (invitationId, inviteeId, status) => {
  const invitations = await getInvitationsCollection();

  const invitation = await invitations.findOne({
    _id: new ObjectId(invitationId),
  });

  if (!invitation) return null;

  if (invitation.inviteeId !== inviteeId) return { unauthorized: true };

  await invitations.updateOne(
    { _id: new ObjectId(invitationId) },
    { $set: { status } }
  );

  return invitations.findOne({ _id: new ObjectId(invitationId) });
};