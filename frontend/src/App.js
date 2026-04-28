import { useState } from 'react';
import { login, register, logout, isAuthenticated } from './services/auth';
import Login from './components/Login';
import CreerEvenement from './components/CreerEvenement';
import MesEvenements from './components/MesEvenements';
import MesInvitations from './components/MesInvitations';
import './components/Accueil.css';

function App() {
    const [loggedIn, setLoggedIn] = useState(isAuthenticated());
    const [tab, setTab] = useState('creer');
    const [refreshCounter, setRefreshCounter] = useState(0);

    const handleLogin = async (email, password, isRegister) => {
        if (isRegister) {
            await register(email, password);
        } else {
            await login(email, password);
        }
        setLoggedIn(true);
    };

    const handleLogout = () => {
        logout();
        setLoggedIn(false);
    };

    const handleEventCreated = () => {
        setRefreshCounter(refreshCounter + 1);
        setTab('evenements');
    };

    if (!loggedIn) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <div className="accueil-container">
            <header className="accueil-header">
                <div className="header-top">
                    <button className="btn-logout" onClick={handleLogout}>🚪 Déconnexion</button>
                </div>
                <h1>🎉 Événements</h1>
                <p>Créez des événements basés sur vos recommandations</p>
            </header>

            <div className="main-content">
                <div className="tab-toggle">
                    <button
                        className={`toggle-btn ${tab === 'creer' ? 'active' : ''}`}
                        onClick={() => setTab('creer')}
                    >
                        ✚ Créer
                    </button>
                    <button
                        className={`toggle-btn ${tab === 'evenements' ? 'active' : ''}`}
                        onClick={() => setTab('evenements')}
                    >
                        📋 Mes événements
                    </button>
                    <button
                        className={`toggle-btn ${tab === 'invitations' ? 'active' : ''}`}
                        onClick={() => setTab('invitations')}
                    >
                        📩 Invitations
                    </button>
                </div>

                {tab === 'creer' && (
                    <CreerEvenement onEventCreated={handleEventCreated} />
                )}
                {tab === 'evenements' && (
                    <MesEvenements refresh={refreshCounter} />
                )}
                {tab === 'invitations' && (
                    <MesInvitations refresh={refreshCounter} />
                )}
            </div>
        </div>
    );
}

export default App;
