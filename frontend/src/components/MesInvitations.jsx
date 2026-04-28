import { useState, useEffect } from 'react';
import { getMyInvitations, respondToInvitation } from '../services/api';

const MesInvitations = ({ refresh }) => {
    const [invitations, setInvitations] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchInvitations();
    }, [refresh]);

    const fetchInvitations = async () => {
        const data = await getMyInvitations();
        setInvitations(data.results || []);
    };

    const handleRespond = async (invitationId, status) => {
        setLoading(true);
        try {
            await respondToInvitation(invitationId, status);
            await fetchInvitations();
        } catch (err) {
            console.error('Error responding:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusLabel = (status) => {
        if (status === 'accepted') return '✅ Acceptée';
        if (status === 'rejected') return '❌ Refusée';
        return '⏳ En attente';
    };

    return (
        <section className="panel">
            <h2>Mes Invitations ({invitations.length})</h2>
            <div className="panel-content">
                {invitations.length > 0 ? (
                    invitations.map((inv, index) => (
                        <div key={index} className="event-card">
                            <div className="event-header">
                                <h3 className="event-title">
                                    {inv.event ? inv.event.title : 'Événement inconnu'}
                                </h3>
                                <span className="rec-category">{getStatusLabel(inv.status)}</span>
                            </div>
                            {inv.event?.description && (
                                <p className="event-description">{inv.event.description}</p>
                            )}
                            <div className="event-details">
                                {inv.event?.date && <span>📅 {inv.event.date}</span>}
                                <span>🕐 Reçue le {new Date(inv.createdAt).toLocaleDateString()}</span>
                            </div>
                            {inv.status === 'pending' && (
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.8rem' }}>
                                    <button
                                        className="btn btn-small btn-accept"
                                        onClick={() => handleRespond(inv._id, 'accepted')}
                                        disabled={loading}
                                    >
                                        ✔ Accepter
                                    </button>
                                    <button
                                        className="btn btn-small btn-reject"
                                        onClick={() => handleRespond(inv._id, 'rejected')}
                                        disabled={loading}
                                    >
                                        ✖ Refuser
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <p className="no-results">Aucune invitation reçue</p>
                )}
            </div>
        </section>
    );
};

export default MesInvitations;
