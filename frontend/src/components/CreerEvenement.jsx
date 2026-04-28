import { useState, useEffect } from 'react';
import { fetchRecommendations, fetchNetwork, createEvent } from '../services/api';

const CreerEvenement = ({ onEventCreated }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [recommendations, setRecommendations] = useState([]);
    const [network, setNetwork] = useState([]);
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [selectedRecipe, setSelectedRecipe] = useState(null);
    const [selectedInvitees, setSelectedInvitees] = useState([]);
    const [maxInvitees, setMaxInvitees] = useState(0);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            const recData = await fetchRecommendations();
            setRecommendations(recData.results || []);
            const netData = await fetchNetwork();
            setNetwork(netData.results || []);
        };
        loadData();
    }, []);

    const parsePeopleCount = (rec) => {
        if (rec.category === 'movies' && rec.watchWith) {
            const parsed = parseInt(rec.watchWith);
            return isNaN(parsed) ? 2 : parsed;
        } else if (rec.category === 'recipes' && rec.cookingFor) {
            const parsed = parseInt(rec.cookingFor);
            return isNaN(parsed) ? 2 : parsed;
        }
        return 0;
    };

    const computeMaxInvitees = (movie, recipe) => {
        let max = 0;
        if (movie) max += parsePeopleCount(movie);
        if (recipe) max += parsePeopleCount(recipe);
        return max;
    };

    const handleSelectRecommendation = (rec) => {
        let newMovie = selectedMovie;
        let newRecipe = selectedRecipe;

        if (rec.category === 'movies') {
            newMovie = selectedMovie?._id === rec._id ? null : rec;
            setSelectedMovie(newMovie);
        } else {
            newRecipe = selectedRecipe?._id === rec._id ? null : rec;
            setSelectedRecipe(newRecipe);
        }

        const newMax = computeMaxInvitees(newMovie, newRecipe);
        setMaxInvitees(newMax);
        setSelectedInvitees(prev => prev.slice(0, newMax));
    };

    const handleToggleInvitee = (userId) => {
        if (selectedInvitees.includes(userId)) {
            setSelectedInvitees(selectedInvitees.filter(id => id !== userId));
        } else {
            if (selectedInvitees.length >= maxInvitees) {
                setError(`Maximum ${maxInvitees} invité(s) autorisé(s)`);
                return;
            }
            setSelectedInvitees([...selectedInvitees, userId]);
            setError('');
        }
    };

    const handleSubmit = async () => {
        if (!title || (!selectedMovie && !selectedRecipe)) {
            setError('Titre et au moins une recommandation requis');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const recommendationIds = [];
            if (selectedMovie) recommendationIds.push(selectedMovie._id);
            if (selectedRecipe) recommendationIds.push(selectedRecipe._id);

            await createEvent({
                title,
                description,
                date,
                recommendationIds,
                maxInvitees,
                invitees: selectedInvitees,
            });
            setTitle('');
            setDescription('');
            setDate('');
            setSelectedMovie(null);
            setSelectedRecipe(null);
            setSelectedInvitees([]);
            if (onEventCreated) onEventCreated();
        } catch (err) {
            setError(err.error || 'Erreur lors de la création');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-event-container">
            <section className="panel">
                <h2>Créer un événement</h2>
                <div className="panel-content">
                    <div className="input-group">
                        <label>Titre</label>
                        <input type="text" placeholder="Soirée film..." value={title} onChange={(e) => setTitle(e.target.value)} />
                    </div>
                    <div className="input-group">
                        <label>Description</label>
                        <input type="text" placeholder="Description..." value={description} onChange={(e) => setDescription(e.target.value)} />
                    </div>
                    <div className="input-group">
                        <label>Date</label>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                </div>
            </section>

            <section className="panel">
                <h2>Sélectionner des recommandations</h2>
                <p className="rec-hint">Vous pouvez choisir jusqu'à 1 film et 1 recette.</p>
                <div className="panel-content">
                    {recommendations.length > 0 ? (
                        <ul className="rec-list">
                            {recommendations.map((rec, index) => {
                                const isSelected = rec.category === 'movies'
                                    ? selectedMovie?._id === rec._id
                                    : selectedRecipe?._id === rec._id;
                                return (
                                <li
                                    key={index}
                                    className={`rec-card ${isSelected ? 'selected' : ''}`}
                                    onClick={() => handleSelectRecommendation(rec)}
                                >
                                    <div className="rec-card-header">
                                        <span className="rec-category">{rec.category === 'movies' ? '🎬 Film' : '🍳 Recette'}</span>
                                        <span className="rec-title">{rec.title}</span>
                                    </div>
                                    <div className="rec-card-details">
                                        {rec.category === 'movies' ? (
                                            <>
                                                {rec.mood && <span>🎭 {rec.mood}</span>}
                                                {rec.watchTime && <span>⏱️ {rec.watchTime}</span>}
                                                {rec.watchWith && <span>👥 {rec.watchWith} personne(s)</span>}
                                            </>
                                        ) : (
                                            <>
                                                {rec.diet && <span>🥗 {rec.diet}</span>}
                                                {rec.timeAvailable && <span>⏱️ {rec.timeAvailable}</span>}
                                                {rec.budget && <span>💰 {rec.budget}</span>}
                                                {rec.skillLevel && <span>📊 {rec.skillLevel}</span>}
                                                {rec.cookingFor && <span>👥 {rec.cookingFor} personne(s)</span>}
                                            </>
                                        )}
                                    </div>
                                    {rec.aiSuggestion && (
                                        <div className="rec-card-ai">
                                            <span className="rec-ai-label">💡 Suggestion IA</span>
                                            <p>{rec.aiSuggestion}</p>
                                        </div>
                                    )}
                                </li>
                            );})}\n                        </ul>
                    ) : (
                        <p className="no-results">Aucune recommandation. Créez-en dans l'application Recommandations.</p>
                    )}
                    {(selectedMovie || selectedRecipe) && (
                        <div className="selection-summary">
                            {selectedMovie && <span className="selection-tag">🎬 {selectedMovie.title}</span>}
                            {selectedRecipe && <span className="selection-tag">🍳 {selectedRecipe.title}</span>}
                            <p className="max-info">Maximum d'invités : <strong>{maxInvitees}</strong></p>
                        </div>
                    )}
                </div>
            </section>

            <section className="panel">
                <h2>Inviter des personnes ({selectedInvitees.length}/{maxInvitees})</h2>
                <div className="panel-content">
                    {network.length > 0 ? (
                        <ul className="network-list">
                            {network.map((person, index) => (
                                <li key={index} className={`network-item ${selectedInvitees.includes(person.userId) ? 'selected' : ''}`}>
                                    <div className="network-info">
                                        {person.imageUrl && <img src={person.imageUrl} alt="" className="network-thumb" />}
                                        <span>{person.fullName}</span>
                                    </div>
                                    <button
                                        className={`btn btn-small ${selectedInvitees.includes(person.userId) ? 'btn-reject' : 'btn-accept'}`}
                                        onClick={() => handleToggleInvitee(person.userId)}
                                    >
                                        {selectedInvitees.includes(person.userId) ? '✖ Retirer' : '✚ Inviter'}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="no-results">Aucun contact. Ajoutez des personnes dans l'application Relations.</p>
                    )}
                </div>
            </section>

            {error && <p className="error-message">{error}</p>}
            <button className="btn btn-create-event" onClick={handleSubmit} disabled={loading}>
                {loading ? '⏳ Création...' : '🎉 Créer l\'événement'}
            </button>
        </div>
    );
};

export default CreerEvenement;
