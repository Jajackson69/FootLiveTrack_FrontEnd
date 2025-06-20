import React, { useContext } from 'react';
import Layout from '../components/Layout';
import LeaderboardList from '../components/LeaderboardList';
import { AuthContext } from '../context/AuthContext';
import styles from './LeaderboardPage.module.css';

export default function LeaderboardPage() {
    const { isAuthenticated } = useContext(AuthContext);

    return (
        <Layout>
            <div className={styles.header}>
                <h2 className={styles.title}>Leaderboard</h2>
            </div>

            <LeaderboardList />

            {!isAuthenticated && (
                <div className={styles.alert}>
                    <p>Sign in to join the leaderboard and track your ranking in real-time!</p>
                </div>
            )}
        </Layout>
    );
}
