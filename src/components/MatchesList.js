import React, { useEffect, useState } from 'react';
import { fetchMatches, fetchLiveMatches } from '../services/api';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const MatchesList = ({ showLiveOnly = false }) => {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [connection, setConnection] = useState(null);

    useEffect(() => {
        // Fetch initial matches from database
        const loadMatches = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = showLiveOnly ? await fetchLiveMatches() : await fetchMatches();
                setMatches(data);
            } catch (error) {
                console.error('Failed to load matches:', error);
                setError('Failed to load matches. Please try again later.');
            } finally {
                setLoading(false);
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
                            const updatedMatches = prevMatches.filter((match) => match.id !== updatedMatch.id);
                            
                            // Only add the match if it meets our filter criteria
                            if (!showLiveOnly || updatedMatch.live) {
                                return [...updatedMatches, updatedMatch];
                            }
                            return updatedMatches;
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
    }, [showLiveOnly]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-betclic-red"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                <strong className="font-bold">Error!</strong>
                <span className="block sm:inline"> {error}</span>
            </div>
        );
    }

    if (matches.length === 0) {
        return (
            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
                <span className="block sm:inline">No matches available at the moment.</span>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match) => (
                <div key={match.id} className="bg-white rounded-2xl shadow overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                    <a href={`/matches/${match.id}`} className="block">
                        <div className="h-40 relative">
                            <img
                                src={match.imageUrl || 'https://via.placeholder.com/400x160?text=Football+Match'}
                                alt=""
                                className="object-cover w-full h-full opacity-80"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent p-4 flex flex-col justify-end">
                                <span className="text-white font-bold">{match.team1 || match.homeTeam} vs {match.team2 || match.awayTeam}</span>
                                <span className="text-gray-300 text-sm">{match.league} · {match.time || new Date(match.startTime).toLocaleString()}</span>
                                {match.live && (
                                    <span className="absolute top-4 right-4 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-bold animate-pulse">
                                        LIVE
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="p-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <span className="font-bold">{match.homeScore || 0}</span>
                                    <span className="mx-2">-</span>
                                    <span className="font-bold">{match.awayScore || 0}</span>
                                </div>
                                <div className="text-sm text-gray-500">
                                    {match.status || 'Upcoming'}
                                </div>
                            </div>
                        </div>
                    </a>
                    <div className="flex justify-around p-4 bg-yellow-300">
                        {[match.odds1 || 1.5, match.oddsDraw || 3.5, match.odds2 || 2.0].map((odd, i) => (
                            <button 
                                key={i} 
                                className="px-3 py-1 bg-white rounded hover:bg-gray-100 transition-colors"
                                onClick={(e) => {
                                    e.preventDefault();
                                    window.location.href = `/matches/${match.id}`;
                                }}
                            >
                                {typeof odd === 'number' ? odd.toFixed(2) : odd}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default MatchesList;
