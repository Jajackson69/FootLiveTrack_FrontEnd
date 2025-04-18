import React, { useEffect, useState } from 'react';
import axios from 'axios';

function MatchesPage() {
    const [matches, setMatches] = useState([]);

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                const response = await axios.get('http://localhost:8080/api/matches');
                setMatches(response.data);
            } catch (error) {
                console.error('Error fetching matches', error);
            }
        };

        fetchMatches();
    }, []);

    return (
        <div>
            <h1>List of Matches</h1>
            <ul>
                {matches.map(match => (
                    <li key={match.id}>{match.name}</li>
                ))}
            </ul>
        </div>
    );
}

export default MatchesPage;
