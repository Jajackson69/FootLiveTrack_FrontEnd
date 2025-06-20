import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { fetchAllBets } from '../services/api';

export default function AdminBetsPage() {
    const [bets, setBets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadBets = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await fetchAllBets();
                setBets(Array.isArray(data) ? data : []);
            } catch (err) {
                setError('Failed to load bets.');
            } finally {
                setLoading(false);
            }
        };
        loadBets();
    }, []);

    return (
        <Layout>
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>
                <h1 style={{ fontSize: '2.2rem', fontWeight: 700, marginBottom: '2rem', textAlign: 'center' }}>All Bets</h1>
                <div style={{ background: '#f8f9fa', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
                    {loading ? (
                        <div style={{ color: '#888', marginBottom: 16 }}>Loading bets...</div>
                    ) : error ? (
                        <div style={{ color: 'red', marginBottom: 16 }}>{error}</div>
                    ) : bets.length === 0 ? (
                        <div style={{ color: '#888', marginBottom: 16 }}>No bets found.</div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
                                <thead>
                                    <tr style={{ background: '#e3e6ea' }}>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Bet ID</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>User Email</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Match</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Bet Type</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Amount</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Odds</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Status</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Placed At</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bets.map(bet => (
                                        <tr key={bet.id}>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'center' }}>{bet.id}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{bet.userEmail || '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{bet.matchName || bet.match || '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{bet.betType || '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'right' }}>{bet.amount != null ? Number(bet.amount).toFixed(2) : '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'right' }}>{bet.odds != null ? Number(bet.odds).toFixed(2) : '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textTransform: 'capitalize' }}>{bet.status || '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{bet.placedAt ? new Date(bet.placedAt).toLocaleString() : '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
} 