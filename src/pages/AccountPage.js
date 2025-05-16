import React, { useContext, useEffect } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import BalanceCard from '../components/BalanceCard';
import PaymentMethodsManager from '../components/PaymentMethodsManager';
import styles from './AccountPage.module.css';

const AccountPage = () => {
    const { user, token, isAuthenticated, fetchUserData } = useContext(AuthContext);

    const userIsLoggedIn = isAuthenticated || !!token || !!sessionStorage.getItem('authToken');

    // 🔁 Recharge les données utilisateur si connecté mais user manquant
    useEffect(() => {
        if (userIsLoggedIn && !user && typeof fetchUserData === 'function') {
            fetchUserData();
        }
    }, [userIsLoggedIn, user, fetchUserData]);

    if (!userIsLoggedIn) {
        return (
            <Layout>
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg">
                    Please log in to view your account.
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className={styles.container}>
                <h2 className={styles.title}>My Account</h2>

                {user ? (
                    <div className={styles.profileCard}>
                        <h3 className={styles.profileTitle}>Profile Information</h3>
                        <div className={styles.profileGrid}>
                            <div className={styles.profileItem}>
                                <p className={styles.profileLabel}>Name</p>
                                <p className={styles.profileValue}>
                                    {user.firstName || user.name || ''} {user.lastName || ''}
                                </p>
                            </div>
                            <div className={styles.profileItem}>
                                <p className={styles.profileLabel}>Email</p>
                                <p className={styles.profileValue}>{user.email || ''}</p>
                            </div>
                            <div className={styles.profileItem}>
                                <p className={styles.profileLabel}>Account Status</p>
                                <p className={styles.profileValue + ' ' + styles.statusIndicator}>
                                    <span className={styles.statusDot}></span>
                                    Active
                                </p>
                            </div>
                            <div className={styles.profileItem}>
                                <p className={styles.profileLabel}>Member Since</p>
                                <p className={styles.profileValue}>{new Date().toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className={styles.profileActions}>
                            <button className={styles.editButton}>
                                Edit Profile
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className={styles.profileCard}>
                        <h3 className={styles.profileTitle}>Profile Information</h3>
                        <p>Loading user information...</p>
                        <button
                            className={styles.editButton}
                            onClick={() => fetchUserData?.()}
                        >
                            Refresh
                        </button>
                    </div>
                )}

                <div className={styles.gridContainer}>
                    <div>
                        <BalanceCard />
                        <div className={styles.historyCard}>
                            <h3 className={styles.cardTitle}>Betting History</h3>
                            <p className={styles.cardDescription}>View your past bets and results</p>
                            <button className={styles.historyButton}>
                                View History
                            </button>
                        </div>
                    </div>
                    <div>
                        <PaymentMethodsManager />
                        <div className={styles.securityCard}>
                            <h3 className={styles.cardTitle}>Account Security</h3>
                            <p className={styles.cardDescription}>Manage your password and security settings</p>
                            <button className={styles.securityButton}>
                                Security Settings
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default AccountPage;
