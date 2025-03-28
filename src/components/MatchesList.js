import React, { useEffect, useState } from 'react';
import { fetchMatches } from '../services/api';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const MatchesList = () => {
    const [matches, setMatches] = useState([]);
    const [connection, setConnection] = useState(null);

    useEffect(() => {
        // Fetch initial matches from database
        const loadMatches = async () => {
            try {
                const data = await fetchMatches();
                setMatches(data);
            } catch (error) {
                console.error('Failed to load matches:', error);
            }
        };

        loadMatches();

        // WebSocket connection for real-time updates
        const socket = new SockJS('http://localhost:8080/matches/socket'); // WebSocket URL
        const stompClient = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                console.log('Connected to WebSocket');
                stompClient.subscribe('/topic/matches', (message) => {
                    if (message.body) {
                        const updatedMatch = JSON.parse(message.body);
                        setMatches((prevMatches) => {
                            // Update the matches list with the new match data
                            // I will need to handle updates, additions, or deletions here
                            const updatedMatches = prevMatches.filter((match) => match.id !== updatedMatch.id);
                            return [...updatedMatches, updatedMatch];
                        });
                    }
                });
            },
            onDisconnect: () => {
                console.log('Disconnected from WebSocket');
            },
            debug: (str) => {
                console.log(str);
            },
        });

        stompClient.activate();
        setConnection(stompClient);

        return () => {
            if (stompClient) {
                stompClient.deactivate();
            }
        };
    }, []);

    return (
        <div>
            <h2>Upcoming Matches</h2>
            <ul>
                {matches.map((match) => (
                    <li key={match.id}>
                        {match.homeTeam} vs {match.awayTeam} - {match.homeScore}:{match.awayScore}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default MatchesList;
