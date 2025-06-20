// src/pages/Dashboard.js
import React, { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import { getBalance, getUserBets } from '../services/api';
import BalanceCard from '../components/BalanceCard';
import MatchesList from '../components/MatchesList';
import styles from './Dashboard.module.css';

export default function Dashboard() {
    const { user, isAuthenticated, loading, fetchUserData } = useContext(AuthContext);
    const [activeBets, setActiveBets] = useState(0);
    const [wonBets, setWonBets] = useState(0);
    const [lostBets, setLostBets] = useState(0);

    // Effect to fetch user data and bets on component mount if needed
    useEffect(() => {
        // Fetch bets for stats
        const fetchBets = async () => {
            if (isAuthenticated && user && user.id) {
                try {
                    const bets = await getUserBets(user.id);
                    setActiveBets(bets.filter(bet => bet.status === 'PENDING' || bet.status === 'ACTIVE').length);
                    setWonBets(bets.filter(bet => bet.status === 'WON').length);
                    setLostBets(bets.filter(bet => bet.status === 'LOST').length);
                } catch (e) {
                    setActiveBets(0);
                    setWonBets(0);
                    setLostBets(0);
                }
            }
        };
        fetchBets();
    }, [isAuthenticated, user]);

    return (
        <Layout>
            <div className={styles.container}>
                {isAuthenticated && user && (
                    <h2 style={{
                        marginBottom: 0,
                        textAlign: 'center',
                        fontFamily: 'cursive, "Comic Sans MS", "Brush Script MT", sans-serif',
                        fontSize: '2.2rem',
                        fontWeight: 700,
                        color: '#444',
                        letterSpacing: '1px',
                        marginTop: '1.5rem'
                    }}>
                        Welcome, {user.firstName || (user.names && user.names[0]) || 'User'}
                    </h2>
                )}
                <div className={styles.dashboardHeader}>
                    <h2 className={styles.title}>Dashboard</h2>
                </div>
                
                {!isAuthenticated && (
                    <div className={styles.authWarning}>
                        <p>Please log in to view your dashboard information.</p>
                    </div>
                )}
                
                {loading && (
                    <div className={styles.loadingIndicator}>
                        <p>Loading your dashboard...</p>
                    </div>
                )}
                
                <div className={styles.gridContainer}>
                    {/* Left column - Balance and Stats */}
                    <div className={styles.leftColumn}>
                        <BalanceCard hideWelcome={true} />

                        <div className={styles.activeBetsCard}>
                            <h3 className={styles.cardTitle}>Active Bets</h3>
                            <div className={styles.statsContainer}>
                                <p className={styles.statNumber}>{activeBets}</p>
                                <span className={styles.statLabel}>bets</span>
                            </div>
                            <p className={styles.cardDescription}>You have {activeBets === 0 ? 'no' : activeBets} active bet{activeBets === 1 ? '' : 's'} at the moment</p>
                        </div>
                        
                        <div style={{ background: '#f3f4f6', color: '#111', borderRadius: '1rem', padding: '2rem', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)', marginTop: '1rem' }}>
                            <h3 className={styles.cardTitle} style={{ color: '#111' }}>Bet Results</h3>
                            <div className={styles.statsContainer}>
                                <span style={{ color: '#4caf50', fontWeight: 'bold', marginRight: 16 }}>Won: {wonBets}</span>
                                <span style={{ color: '#e63946', fontWeight: 'bold' }}>Lost: {lostBets}</span>
                            </div>
                            <p className={styles.cardDescription} style={{ color: '#333' }}>Total finished bets: {wonBets + lostBets}</p>
                        </div>
                    </div>
                    
                    {/* Right column - Live Matches */}
                    <div className={styles.rightColumn}>
                        <div className={styles.matchesCard}>
                            <h3 className={styles.sectionTitle}>Live Matches</h3>
                            <MatchesList showLiveOnly={true} />
                        </div>
                        
                        <div className={styles.upcomingMatchesCard}>
                            <h3 className={styles.sectionTitle}>Upcoming Matches</h3>
                            <p className={styles.sectionDescription}>Place your bets on upcoming matches and win big!</p>
                            <a 
                                href="/matches" 
                                className={styles.viewAllButton}
                            >
                                View All Matches
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
