import React, { useState, useEffect } from 'react';
import { fetchMatches } from '../services/api';
import LoginForm from './LoginForm';
import { useHistory } from 'react-router-dom';
import styles from './Home.module.css';

function Home() {
    const [matches, setMatches] = useState([]);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const history = useHistory();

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
        localStorage.removeItem('authToken');
        setIsAuthenticated(false);
        history.push('/login');
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>FootLiveTrack</h1>
            {isAuthenticated ? (
                <div>
                    <button onClick={handleLogout} className={styles.logoutButton}>Logout</button>
                    <div className="flex flex-col gap-6">
                        {matches.map((match) => (
                            <div key={match.id} className={styles.matchCard}>
                                <div className={styles.matchImage}>
                                    <img src={match.imageUrl || 'https://via.placeholder.com/400x160'} alt="Match Preview" />
                                    <div className={styles.matchImageOverlay}>
                                        <div className={styles.matchTitle}>{match.team1} vs {match.team2}</div>
                                        <div className={styles.matchDetails}>{match.league || 'League'} · {match.time || '20:45'}</div>
                                    </div>
                                </div>
                                <div className={styles.oddsContainer}>
                                    <button className={styles.oddsButton}>{match.odds1 || '1.20'}</button>
                                    <button className={styles.oddsButton}>{match.oddsDraw || '3.90'}</button>
                                    <button className={styles.oddsButton}>{match.odds2 || '4.60'}</button>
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
