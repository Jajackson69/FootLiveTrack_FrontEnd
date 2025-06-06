// src/pages/Dashboard.js
import React, { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import { getBalance } from '../services/api';
import BalanceCard from '../components/BalanceCard';
import MatchesList from '../components/MatchesList';
import styles from './Dashboard.module.css';

export default function Dashboard() {
    const { user, isAuthenticated, loading, fetchUserData } = useContext(AuthContext);
    const [activeBets, setActiveBets] = useState(0);
    const [notifications, setNotifications] = useState(3); // Placeholder
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Function to refresh user data
    const refreshUserData = async () => {
        setIsRefreshing(true);
        try {
            await fetchUserData();
        } catch (error) {
            console.error('Error refreshing user data:', error);
        } finally {
            setIsRefreshing(false);
        }
    };

    // Effect to fetch user data on component mount if needed
    useEffect(() => {
        if (isAuthenticated && !user) {
            refreshUserData();
        }
    }, [isAuthenticated, user]);

    return (
        <Layout>
            <div className={styles.container}>
                <div className={styles.dashboardHeader}>
                    <h2 className={styles.title}>Dashboard</h2>
                    {isAuthenticated && (
                        <button 
                            onClick={refreshUserData} 
                            className={styles.refreshButton}
                            disabled={isRefreshing || loading}
                        >
                            {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
                        </button>
                    )}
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
                        <BalanceCard />
                        
                        <div className={styles.activeBetsCard}>
                            <h3 className={styles.cardTitle}>Active Bets</h3>
                            <div className={styles.statsContainer}>
                                <p className={styles.statNumber}>{activeBets}</p>
                                <span className={styles.statLabel}>bets</span>
                            </div>
                            <p className={styles.cardDescription}>You have no active bets at the moment</p>
                        </div>
                        
                        <div className={styles.notificationsCard}>
                            <h3 className={styles.cardTitle}>Notifications</h3>
                            <div className={styles.statsContainer}>
                                <p className={styles.statNumber}>{notifications}</p>
                                <span className={styles.statLabel}>unread</span>
                            </div>
                            <p className={styles.cardDescription}>Check your latest updates</p>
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
