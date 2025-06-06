// src/pages/ProfilePage.jsx
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import { getUserProfile } from '../services/api';
import styles from './ProfilePage.module.css';

const ProfilePage = () => {
    const { token, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        console.log('Token from context:', token);
        console.log('User data from sessionStorage:', sessionStorage.getItem('userData'));
        
        if (!token) {
            console.log('No token found, redirecting to login');
            navigate('/login');
            return;
        }

        const fetchProfile = async () => {
            try {
                const userProfile = await getUserProfile();
                setProfile(userProfile);
            } catch (err) {
                console.error('Error during profile load:', err);
                setError('Impossible. Refresh page please');
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [token, navigate]);

    if (loading) {
        return (
            <Layout>
                <div className={styles.loader}>Loading profile...</div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout>
                <div className={styles.error}>{error}</div>
            </Layout>
        );
    }

    if (!profile) {
        return (
            <Layout>
                <div className={styles.error}>Profile introuvable.</div>
            </Layout>
        );
    }

    const formatDate = (rawDate) => {
        if (!rawDate) return '';
        const d = new Date(rawDate);
        return d.toLocaleDateString();
    };

    return (
        <Layout>
            <div className={styles.container}>
                <h1 className={styles.header}>My Profile</h1>

                <div className={styles.card}>
                    <h2 className={styles.sectionTitle}>Basic Information</h2>

                    <div className={styles.row}>
                        <span className={styles.label}>Names:</span>
                        <span className={styles.value}>
              {profile.names && profile.names.join(' ')}
            </span>
                    </div>

                    <div className={styles.row}>
                        <span className={styles.label}>Email:</span>
                        <span className={styles.value}>{profile.email}</span>
                    </div>
                    <div className={styles.row}>
                        <span className={styles.label}>Registered On:</span>
                        <span className={styles.value}>
              {formatDate(profile.registrationDate)}
            </span>
                    </div>


                    <div className={styles.row}>
                        <span className={styles.label}>Balance:</span>
                        <span className={styles.value}>{profile.balance.toFixed(2)}€</span>
                    </div>
                </div>

                <div className={styles.card}>
                    <h2 className={styles.sectionTitle}>Personal Information</h2>
                    <div className={styles.row}>
                        <span className={styles.label}>Birth Date:</span>
                        <span className={styles.value}>{profile.birthDate}</span>
                    </div>
                    <div className={styles.row}>
                        <span className={styles.label}>Country:</span>
                        <span className={styles.value}>{profile.country}</span>
                    </div>
                    <div className={styles.row}>
                        <span className={styles.label}>City:</span>
                        <span className={styles.value}>{profile.city}</span>
                    </div>
                </div>

                <div className={styles.card}>
                    <h2 className={styles.sectionTitle}>Contact Information</h2>
                    <div className={styles.row}>
                        <span className={styles.label}>Phone Country Code:</span>
                        <span className={styles.value}>{profile.phoneCountryCode}</span>
                    </div>
                    <div className={styles.row}>
                        <span className={styles.label}>Phone Number:</span>
                        <span className={styles.value}>{profile.phoneNumber}</span>
                    </div>
                </div>

                <div className={styles.card}>
                    <h2 className={styles.sectionTitle}>Address Information</h2>
                    <div className={styles.row}>
                        <span className={styles.label}>Address Line 1:</span>
                        <span className={styles.value}>{profile.addressLine1}</span>
                    </div>
                    <div className={styles.row}>
                        <span className={styles.label}>Address Line 2:</span>
                        <span className={styles.value}>{profile.addressLine2}</span>
                    </div>
                    <div className={styles.row}>
                        <span className={styles.label}>ZIP Code:</span>
                        <span className={styles.value}>{profile.zipCode}</span>
                    </div>

                </div>



                <div className={styles.footer}>
                    <button className={styles.disconnectButton} onClick={logout}>
                        Disconnect
                    </button>
                </div>
            </div>
        </Layout>
    );
};

export default ProfilePage;
