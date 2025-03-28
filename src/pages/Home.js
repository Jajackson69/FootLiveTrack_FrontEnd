import React, { useState, useEffect } from 'react';
import { fetchMatches } from '../services/api';

function Home() {
    const [matches, setMatches] = useState([]);

    useEffect(() => {
        const getMatches = async () => {
            const data = await fetchMatches();
            setMatches(data);
        };
        getMatches();
    }, []);

    return (
        <div>
            <h1>Upcoming Matches</h1>
            <ul>
                {matches.map(match => (
                    <li key={match.id}>{match.team1} vs {match.team2}</li>
                ))}
            </ul>
        </div>
    );
}

export default Home;
