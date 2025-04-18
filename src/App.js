import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'; // Met à jour les imports
import LoginPage from './pages/LoginPage';
import MatchesPage from './pages/MatchesPage';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    return (
        <Router>
            <Routes>
                {/* Route pour la page de login */}
                <Route path="/" element={<LoginPage setIsAuthenticated={setIsAuthenticated} />} />

                {/* Route pour la page des matchs, accessible uniquement après connexion */}
                <Route path="/matches" element={isAuthenticated ? <MatchesPage /> : <LoginPage setIsAuthenticated={setIsAuthenticated} />} />
            </Routes>
        </Router>
    );
}

export default App;
