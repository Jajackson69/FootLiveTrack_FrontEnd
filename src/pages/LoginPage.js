// src/pages/LoginPage.js
import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import styles from './LoginPage.module.css';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogin = async e => {
        e.preventDefault();
        if (!email || !password) {
            setError('Please enter both email and password');
            return;
        }
        
        setIsLoading(true);
        setError('');
        
        try {
            const data = await loginUser(email, password);
            login(data.token, data.user);
            if (data.user && data.user.role && data.user.role.toLowerCase() === 'admin') {
                navigate('/admin');
            } else {
                navigate('/home');
            }
        } catch (e) {
            setError(e.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.formContainer}>
                <div className={styles.logo}>
                    <h1 className={styles.logoText}>FootLiveTrack</h1>
                </div>
                
                <form onSubmit={handleLogin} className={styles.form}>
                    {error && <div className={styles.error}>{error}</div>}
                    
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Email</label>
                        <input 
                            type="email" 
                            className={styles.input}
                            value={email} 
                            onChange={e => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            disabled={isLoading}
                        />
                    </div>
                    
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Password</label>
                        <input 
                            type="password" 
                            className={styles.input}
                            value={password} 
                            onChange={e => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            disabled={isLoading}
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className={styles.button}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Logging in...' : 'Log In'}
                    </button>
                    
                    <div className={styles.forgotPassword}>
                        Forgot your password? <Link to="/reset-password" className={styles.link}>Reset here</Link>
                    </div>
                    
                    <div className={styles.forgotPassword}>
                        Don't have an account? <Link to="/registration" className={styles.link}>Register</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
