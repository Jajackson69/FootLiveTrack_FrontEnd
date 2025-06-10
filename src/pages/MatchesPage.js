import React, { useState, useContext } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import MatchesList from '../components/MatchesList';
import styles from './MatchesPage.module.css';

export default function MatchesPage() {
    const { isAuthenticated } = useContext(AuthContext);
    const [showLiveOnly, setShowLiveOnly] = useState(false);

    return (
        <Layout>
            <div className={styles.header}>
                <h2 className={styles.title}>Football Matches</h2>
                <div className={styles.buttonGroup}>
                    <button
                        onClick={() => setShowLiveOnly(false)}
                        className={`${styles.button} ${!showLiveOnly ? styles.active : styles.inactive}`}
                    >
                        All Matches
                    </button>
                    <button
                        onClick={() => setShowLiveOnly(true)}
                        className={`${styles.button} ${showLiveOnly ? styles.active : styles.inactive}`}
                    >
                        Live Matches
                    </button>
                </div>
            </div>

            <MatchesList showLiveOnly={showLiveOnly} />

            {!isAuthenticated && (
                <div className={styles.alert}>
                    <p>
                        Sign in to place bets and track your wagers in real-time!
                    </p>
                </div>
            )}
        </Layout>
    );
}
