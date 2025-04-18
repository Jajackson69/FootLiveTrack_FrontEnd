import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // Si tu utilises React Router v6
import 'src/pages/login.css';  // Assure-toi que le chemin du fichier CSS est correct

function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const navigate = useNavigate(); // Remplacé `useHistory` par `useNavigate` pour React Router v6

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Appel à l'API pour la connexion
            const response = await axios.post('http://localhost:8080/users/login', {
                email,
                password
            });

            // Si la connexion est réussie, on redirige l'utilisateur vers le tableau de bord
            if (response.status === 200) {
                localStorage.setItem('token', response.data.token); // Sauvegarder le token dans le localStorage
                navigate('/dashboard'); // Redirection vers la page dashboard
            }
        } catch (error) {
            // Afficher un message d'erreur si la connexion échoue
            const message = error.response?.data || 'Erreur inconnue. Veuillez réessayer.';
            setErrorMessage(message);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <h2 className="login-title">Connexion</h2>
                <form onSubmit={handleLogin}>
                    <div className="mb-4">
                        <label htmlFor="email" className="block text-sm font-semibold mb-2">Email</label>
                        <input
                            type="email"
                            id="email"
                            className="input-field"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="password" className="block text-sm font-semibold mb-2">Mot de passe</label>
                        <input
                            type="password"
                            id="password"
                            className="input-field"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {errorMessage && <div className="error-message">{errorMessage}</div>}
                    <button type="submit" className="button">Se connecter</button>
                </form>
                <div className="link">
                    <a href="/forgot-password">Mot de passe oublié ?</a>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
