import React, { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { fetchLeaderboard } from '../services/api';
import styles from '../pages/LeaderboardPage.module.css';

export default function LeaderboardList() {
    const [leaders, setLeaders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadLeaderboard = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await fetchLeaderboard();
                setLeaders(data);
            } catch (err) {
                setError('Failed to load leaderboard.');
            } finally {
                setLoading(false);
            }
        };

        loadLeaderboard();

        const socket = new SockJS(`${process.env.REACT_APP_API_URL}/leaderboard/socket`);
        const stompClient = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                stompClient.subscribe('/topic/leaderboard', (message) => {
                    if (message.body) {
                        const updatedList = JSON.parse(message.body);
                        setLeaders(updatedList);
                    }
                });
            },
            onDisconnect: () => console.log('Disconnected from leaderboard socket'),
        });

        stompClient.activate();

        return () => {
            stompClient.deactivate();
        };
    }, []);

    if (loading) return <div className={styles.loader}>Loading...</div>;
    if (error) return <div className={styles.error}>{error}</div>;
    if (leaders.length === 0) return <div className={styles.empty}>No data available.</div>;

    return (
        <div className={styles.tableWrapper}>
            <table className={styles.table}>
                <thead>
                <tr>
                    <th>Rank</th>
                    <th>User</th>
                    <th>Points</th>
                    <th>Wins</th>
                </tr>
                </thead>
                <tbody>
                {leaders.map((user, index) => (
                    <tr key={user.id || index}>
                        <td>{index + 1}</td>
                        <td>{user.username}</td>
                        <td>{user.points}</td>
                        <td>{user.wins}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
