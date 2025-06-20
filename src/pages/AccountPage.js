import React, { useContext, useEffect } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import styles from './AccountPage.module.css';
import {Link} from "react-router-dom";

const AccountPage = () => {
    const { user, token, isAuthenticated, fetchUserData, logout } = useContext(AuthContext);

    const userIsLoggedIn = isAuthenticated || !!token || !!sessionStorage.getItem('authToken');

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

    const balance = user?.balance ?? 0;
    const retrievable = user?.retrievableAmount ?? 0;

    return (
        <Layout>
            <div className={styles.darkContainer}>

                <div className={styles.header}>
                    <h1 className={styles.title}>My account</h1>

                </div>


                <div className={styles.balanceSection}>
                    <div className={styles.balanceAmount}>{Number(balance).toFixed(2)}€</div>
                    <div className={styles.retrievableText}>
                        Amount retrievable : {retrievable.toFixed(2)}€
                    </div>
                    <div className={styles.balanceActions}>
                        <button className={styles.retrieveButton}>Retrieve</button>
                        <button className={styles.depositButton}>Deposit</button>
                    </div>
                </div>


                <div className={styles.menuSection}>
                    <h2 className={styles.menuTitle}>Manage my account</h2>
                    <ul className={styles.menuList}>
                        <li className={styles.menuItem}>
                            <Link to="/profile" className={styles.menuLink}>
                                My profile
                            </Link>
                        </li>
                        <li className={styles.menuItem}>
                            <Link to="/payment-methods" className={styles.menuLink}>
                                Payment methods
                            </Link>
                        </li>
                        <li className={styles.menuItem}>
                            <Link to="/bets" className={styles.menuLink}>
                                My operations
                            </Link>
                        </li>
                        <li className={styles.menuItem}>
                            <Link to="/documents" className={styles.menuLink}>
                                My documents
                            </Link>
                        </li>
                    </ul>
                </div>


                <div className={styles.disconnectSection}>
                    <button className={styles.disconnectButton} onClick={logout}>
                        Disconnect
                    </button>
                </div>
            </div>
        </Layout>
    );
};

export default AccountPage;
