import { useState, useEffect } from 'react';
import { getMyEvents, deleteEvent, getEventById, fetchNetwork } from '../services/api';

const MesEvenements = ({ refresh }) => {
    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [invitations, setInvitations] = useState([]);
    const [network, setNetwork] = useState([]);

    useEffect(() => {
        fetchEvents();
    }, [refresh]);

    const fetchEvents = async () => {
        console.log("these are my events Hamou")
        const data = await getMyEvents();
        setEvents(data.results || []);
    };

    const handleDelete = async (id) => {
        await deleteEvent(id);
        fetchEvents();
    };

    const handleViewDetails = async (id) => {
        const [eventData, netData] = await Promise.all([
            getEventById(id),
            fetchNetwork()
        ]);
        setSelectedEvent(eventData.event);
        setInvitations(eventData.invitations || []);
        setNetwork(netData.results || []);
    };

    const getInviteeProfile = (inviteeId) => {
        return network.find(p => p.userId === inviteeId);
    };

    if (selectedEvent) {
        return (
            <section className="panel">
                <div className="event-header">
                    <button className="btn-delete" onClick={() => setSelectedEvent(null)}>← Retour</button>
                </div>
                <h2>{selectedEvent.title}</h2>
                <div className="panel-content">
                    {selectedEvent.description && <p className="event-description">{selectedEvent.description}</p>}
                    <div className="event-details">
                        {selectedEvent.date && <span>📅 {selectedEvent.date}</span>}
                        <span>👥 Max {selectedEvent.maxInvitees} invité(s)</span>
                        <span>🕐 Créé le {new Date(selectedEvent.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 style={{ marginTop: '1rem' }}>Invitations ({invitations.length})</h3>
                    {invitations.length > 0 ? (
                        <ul className="network-list">
                            {invitations.map((inv, i) => {
                                const profile = getInviteeProfile(inv.inviteeId);
                                return (
                                    <li key={i} className="network-item">
                                        <div className="network-info">
                                            {profile?.imageUrl && <img src={profile.imageUrl} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />}
                                            <span>{profile?.fullName || inv.inviteeId}</span>
                                        </div>
                                        <span className="rec-category">{inv.status}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="no-results">Aucune invitation</p>
                    )}
                </div>
            </section>
        );
    }

    return (
        <section className="panel">
            <h2>Mes Événements ({events.length})</h2>
            <div className="panel-content">
                {events.length > 0 ? (
                    events.map((event, index) => (
                        <div key={index} className="event-card" onClick={() => handleViewDetails(event._id)} style={{ cursor: 'pointer' }}>
                            <div className="event-header">
                                <h3 className="event-title">{event.title}</h3>
                                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                                    <span className="rec-category">
                                        {event.role === 'invitee' ? '🎟️ Invité' : '👑 Créateur'}
                                    </span>
                                    {event.role !== 'invitee' && (
                                        <button className="btn-delete" onClick={(e) => { e.stopPropagation(); handleDelete(event._id); }}>🗑️</button>
                                    )}
                                </div>
                            </div>
                            {event.description && <p className="event-description">{event.description}</p>}
                            <div className="event-details">
                                {event.date && <span>📅 {event.date}</span>}
                                <span>👥 Max {event.maxInvitees} invité(s)</span>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="no-results">Aucun événement créé</p>
                )}
            </div>
        </section>
    );
};

export default MesEvenements;
