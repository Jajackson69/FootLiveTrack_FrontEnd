import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMatches, fetchLiveMatches } from '../services/api';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import styles from '../pages/MatchesPage.module.css';
import { teamImages, defaultImage } from '../data/teamImages';

const getTeamImage = (teamName) => teamImages[teamName] || defaultImage;

const MatchesList = ({ showLiveOnly = false }) => {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [connection, setConnection] = useState(null);
    const navigate = useNavigate();

    // Helper to check if a match is not finished
    const isNotFinished = match =>
        match.status && typeof match.status === 'string'
            ? match.status.toUpperCase() !== 'FINISHED'
            : true;

    useEffect(() => {
        // Fetch initial matches from database
        const loadMatches = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = showLiveOnly ? await fetchLiveMatches() : await fetchMatches();
                setMatches(Array.isArray(data) ? data.filter(isNotFinished) : []);
            } catch (error) {
                console.error('Failed to load matches:', error);
                setError('Failed to load matches. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        loadMatches();

        // WebSocket connection for real-time updates
        const socket = new SockJS(`${process.env.REACT_APP_API_URL}/matches/socket`); // WebSocket URL
        const stompClient = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                console.log('Connected to WebSocket');
                stompClient.subscribe('/topic/matches', (message) => {
                    if (message.body) {
                        const updatedMatch = JSON.parse(message.body);
                        console.log('WebSocket update received:', updatedMatch); // Debug log
                        setMatches((prevMatches) => {
                            let newMatches = prevMatches.map((match) =>
                                match.id === updatedMatch.id ? updatedMatch : match
                            );
                            // Remove finished matches robustly
                            newMatches = newMatches.filter(isNotFinished);
                            if (showLiveOnly) {
                                newMatches = newMatches.filter(m => m.live);
                            }
                            return newMatches;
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

    // Grouper les matchs par date
    const matchesByDate = matches.reduce((acc, match) => {
        const date = format(new Date(match.matchTime), 'yyyy-MM-dd');
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(match);
        return acc;
    }, {});

    // Trier les dates
    const sortedDates = Object.keys(matchesByDate).sort((a, b) => new Date(a) - new Date(b));

    return (
        <div className="max-w-4xl mx-auto px-4 py-4">
            {sortedDates.map((date) => (
                <div key={date} className="mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">
                        {format(new Date(date), 'EEEE, MMMM d, yyyy', { locale: enUS })}
                    </h2>
                    <div className="space-y-4">
                        {matchesByDate[date].map((match) => (
                            <div key={match.id} className={styles.matchCard}>
                                <div className={styles.matchHeader}>
                                    <span className={styles.leagueName}>
                                        {match.league || 'Ligue 1'}
                                        {match.live && <span className={styles.liveBadge}>LIVE</span>}
                                    </span>
                                    <span className={styles.matchTime}>
                                        {format(new Date(match.matchTime), 'HH:mm', { locale: enUS })}
                                    </span>
                                </div>
                                
                                <div className={styles.matchContent}>
                                    <div className={styles.teamsContainer}>
                                        <div className={styles.team}>
                                            <img 
                                                src={getTeamImage(match.homeTeam)} 
                                                alt={match.homeTeam}
                                                className={styles.teamLogo}
                                            />
                                            <span className={styles.teamName}>{match.homeTeam}</span>
                                        </div>
                                        
                                        <div className={styles.vsContainer}>
                                            {match.live ? (
                                                <div className={styles.liveCenter}>
                                                    <span className={styles.score}>{(match.homeScore ?? 0)} - {(match.awayScore ?? 0)}</span>
                                                    <span className={styles.minute}>{match.currentMinute ?? 0}′</span>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className={styles.matchDate}>
                                                        {format(new Date(match.matchTime), 'MMM d, yyyy', { locale: enUS })}
                                                    </div>
                                                    <span className={styles.vs}>VS</span>
                                                </>
                                            )}
                                        </div>
                                        
                                        <div className={styles.team}>
                                            <img 
                                                src={getTeamImage(match.awayTeam)} 
                                                alt={match.awayTeam}
                                                className={styles.teamLogo}
                                            />
                                            <span className={styles.teamName}>{match.awayTeam}</span>
                                        </div>
                                    </div>
                                    
                                    <div className={styles.oddsContainer}>
                                        {[
                                            { type: '1', odd: match.oddsHome || 1.5, label: '1' },
                                            { type: 'X', odd: match.oddsDraw || 3.5, label: 'X' },
                                            { type: '2', odd: match.oddsAway || 2.0, label: '2' }
                                        ].map((item, i) => (
                                            <div key={i} className={styles.oddButton}>
                                                <div className={styles.oddLabel}>{item.label}</div>
                                                <div className={styles.oddValue}>
                                                    {typeof item.odd === 'number' ? item.odd.toFixed(2) : item.odd}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    
                                    <button 
                                        className={styles.viewButton}
                                        onClick={() => navigate(`/matches/${match.id}`)}
                                    >
                                        View Match
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default MatchesList;
