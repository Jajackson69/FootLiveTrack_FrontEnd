import React, { useState, useEffect } from 'react';
import { fetchMatches } from '../services/api';
import LoginForm from './LoginForm';
import { useHistory } from 'react-router-dom';  // Pour rediriger après le logout

function Home() {
    const [matches, setMatches] = useState([]);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const history = useHistory();  // Pour la redirection après déconnexion

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            setIsAuthenticated(true);
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            const getMatches = async () => {
                const data = await fetchMatches();
                setMatches(data);
            };
            getMatches();
        }
    }, [isAuthenticated]);

    const handleLogout = () => {
        localStorage.removeItem('authToken'); // Supprimer le token
        setIsAuthenticated(false); // Mettre l'état à non authentifié
        history.push('/login'); // Rediriger vers la page de connexion
    };

    return (
        <div className="bg-gray-100 min-h-screen p-4">
            <h1 className="text-2xl font-bold text-center text-red-600 mb-6">FootLiveTrack</h1>
            {isAuthenticated ? (
                <div>
                    <button onClick={handleLogout} className="mb-4 bg-red-500 text-white p-2 rounded">Logout</button>
                    <div className="flex flex-col gap-6">
                        {matches.map((match) => (
                            <div key={match.id} className="bg-white rounded-2xl shadow-md overflow-hidden">
                                <div className="w-full h-40 bg-black relative">
                                    <img src={match.imageUrl || 'https://via.placeholder.com/400x160'} alt="Match Preview" className="object-cover w-full h-full opacity-80" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent p-4 flex flex-col justify-end">
                                        <div className="text-white font-bold text-lg">{match.team1} vs {match.team2}</div>
                                        <div className="text-sm text-gray-300">{match.league || 'League'} · {match.time || '20:45'}</div>
                                    </div>
                                </div>
                                <div className="flex justify-around p-4 bg-yellow-300 text-black text-sm font-semibold">
                                    <button className="px-4 py-2 rounded bg-white hover:bg-gray-100">{match.odds1 || '1.20'}</button>
                                    <button className="px-4 py-2 rounded bg-white hover:bg-gray-100">{match.oddsDraw || '3.90'}</button>
                                    <button className="px-4 py-2 rounded bg-white hover:bg-gray-100">{match.odds2 || '4.60'}</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <LoginForm setIsAuthenticated={setIsAuthenticated} />
            )}
        </div>
    );
}

export default Home;
