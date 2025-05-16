import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import styles from './RegisterPage.module.css';

export default function RegisterPage() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const navigate = useNavigate();

    const handleRegister = async e => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/users/register', {
                firstName, lastName, email, password
            });
            alert('Registration successful. Check your email to verify.');
            navigate('/login');
        } catch (err) {
            setErrorMessage('Registration failed: ' + err.response?.data);
        }
    };

    return (
        <div className={styles.landingPageContainer}>
            <form onSubmit={handleRegister} className={styles.card}>
                <h2 className={styles.title}>Sign Up</h2>
                {errorMessage && <div className={styles.errorMessage}>{errorMessage}</div>}

                {['First Name', 'Last Name', 'Email', 'Password'].map((label, i) => (
                    <div key={i} className={styles.inputGroup}>
                        <label className={styles.inputLabel}>{label}</label>
                        <input
                            type={label === 'Email' ? 'email' : label === 'Password' ? 'password' : 'text'}
                            className={styles.inputField}
                            value={[firstName, lastName, email, password][i]}
                            onChange={e => [setFirstName, setLastName, setEmail, setPassword][i](e.target.value)}
                            required
                        />
                    </div>
                ))}

                <button type="submit" className={`${styles.button} ${styles.registerBtn}`}>
                    Create Account
                </button>
                
                <div className={styles.registrationOption}>
                    <Link to="/registration" className={`${styles.button} ${styles.wizardBtn}`}>
                        Try our new step-by-step registration
                    </Link>
                </div>

                <p className={styles.loginPrompt}>
                    Already have an account?{' '}
                    <Link to="/login" className={styles.linkText}>Log In</Link>
                </p>
            </form>
        </div>
    );
}
