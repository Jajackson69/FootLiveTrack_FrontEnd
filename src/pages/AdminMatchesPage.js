import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { fetchMatches, createMatch, deleteMatch, updateMatch } from '../services/api';

export default function AdminMatchesPage() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
        homeTeam: '',
        awayTeam: '',
        league: '',
        matchTime: '',
        oddsHome: '',
        oddsDraw: '',
        oddsAway: ''
    });
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [editId, setEditId] = useState(null);
    const [editError, setEditError] = useState('');

    useEffect(() => {
        loadMatches();
    }, []);

    const loadMatches = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await fetchMatches();
            setMatches(Array.isArray(data) ? data : []);
        } catch (err) {
            setError('Failed to load matches.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = () => {
        setForm({ homeTeam: '', awayTeam: '', league: '', matchTime: '', oddsHome: '', oddsDraw: '', oddsAway: '' });
        setFormError('');
        setEditId(null);
        setShowModal(true);
    };

    const handleOpenEditModal = (match) => {
        setForm({
            homeTeam: match.homeTeam || '',
            awayTeam: match.awayTeam || '',
            league: match.league || '',
            matchTime: match.matchTime ? match.matchTime.slice(0, 16) : '', // for datetime-local
            oddsHome: match.oddsHome || '',
            oddsDraw: match.oddsDraw || '',
            oddsAway: match.oddsAway || ''
        });
        setFormError('');
        setEditError('');
        setEditId(match.id);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setFormError('');
        setEditError('');
        setEditId(null);
    };

    const handleFormChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleCreateMatch = async e => {
        e.preventDefault();
        setFormError('');
        if (!form.homeTeam || !form.awayTeam || !form.matchTime || !form.oddsHome || !form.oddsDraw || !form.oddsAway) {
            setFormError('Please fill in all required fields.');
            return;
        }
        if (form.homeTeam === form.awayTeam) {
            setFormError('Home and away teams must be different.');
            return;
        }
        setSubmitting(true);
        try {
            await createMatch({
                homeTeam: form.homeTeam,
                awayTeam: form.awayTeam,
                league: form.league,
                matchTime: form.matchTime,
                oddsHome: parseFloat(form.oddsHome),
                oddsDraw: parseFloat(form.oddsDraw),
                oddsAway: parseFloat(form.oddsAway)
            });
            setShowModal(false);
            setForm({ homeTeam: '', awayTeam: '', league: '', matchTime: '', oddsHome: '', oddsDraw: '', oddsAway: '' });
            await loadMatches();
        } catch (err) {
            setFormError('Failed to create match.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditMatch = async e => {
        e.preventDefault();
        setEditError('');
        if (!form.homeTeam || !form.awayTeam || !form.matchTime || !form.oddsHome || !form.oddsDraw || !form.oddsAway) {
            setEditError('Please fill in all required fields.');
            return;
        }
        if (form.homeTeam === form.awayTeam) {
            setEditError('Home and away teams must be different.');
            return;
        }
        setSubmitting(true);
        try {
            await updateMatch(editId, {
                homeTeam: form.homeTeam,
                awayTeam: form.awayTeam,
                league: form.league,
                matchTime: form.matchTime,
                oddsHome: parseFloat(form.oddsHome),
                oddsDraw: parseFloat(form.oddsDraw),
                oddsAway: parseFloat(form.oddsAway)
            });
            setShowModal(false);
            setEditId(null);
            setForm({ homeTeam: '', awayTeam: '', league: '', matchTime: '', oddsHome: '', oddsDraw: '', oddsAway: '' });
            await loadMatches();
        } catch (err) {
            setEditError('Failed to update match.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleFinishMatch = async (match) => {
        setDeleteError('');
        if (!window.confirm('Are you sure you want to finish this match?')) return;
        try {
            await updateMatch(match.id, {
                ...match,
                status: 'FINISHED'
            });
            await loadMatches();
        } catch (err) {
            setDeleteError(err.message || 'Failed to finish match.');
        }
    };

    // Only show matches that are not finished
    const filteredMatches = matches.filter(match =>
        !match.status || (typeof match.status === 'string'
            ? match.status.toUpperCase() !== 'FINISHED'
            : true)
    );

    return (
        <Layout>
            <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem' }}>
                <h1 style={{ fontSize: '2.2rem', fontWeight: 700, marginBottom: '2rem', textAlign: 'center' }}>Match Management</h1>
                <div style={{ marginBottom: 32 }}>
                    <button onClick={handleOpenModal} style={{ background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 24px', fontWeight: 600, fontSize: '1rem', cursor: 'pointer' }}>
                        + Create New Match
                    </button>
                </div>
                <div style={{ background: '#f8f9fa', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
                    <h2 style={{ fontSize: '1.3rem', marginBottom: 16 }}>All Matches</h2>
                    {deleteError && <div style={{ color: 'red', marginBottom: 10 }}>{deleteError}</div>}
                    {loading ? (
                        <div style={{ color: '#888', marginBottom: 16 }}>Loading matches...</div>
                    ) : error ? (
                        <div style={{ color: 'red', marginBottom: 16 }}>{error}</div>
                    ) : filteredMatches.length === 0 ? (
                        <div style={{ color: '#888', marginBottom: 16 }}>No matches found.</div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
                                <thead>
                                    <tr style={{ background: '#e3e6ea' }}>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>ID</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Home Team</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Away Team</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>League</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Date/Time</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Status</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Home Odds</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Draw Odds</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Away Odds</th>
                                        <th style={{ padding: '10px 8px', borderBottom: '1px solid #ddd' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredMatches.map(match => (
                                        <tr key={match.id}>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'center' }}>{match.id}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{match.homeTeam}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{match.awayTeam}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{match.league || '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{match.matchTime ? new Date(match.matchTime).toLocaleString() : '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textTransform: 'capitalize' }}>{match.status || '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'center' }}>{typeof match.oddsHome === 'number' ? match.oddsHome.toFixed(2) : '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'center' }}>{typeof match.oddsDraw === 'number' ? match.oddsDraw.toFixed(2) : '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee', textAlign: 'center' }}>{typeof match.oddsAway === 'number' ? match.oddsAway.toFixed(2) : '-'}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>
                                                <button onClick={() => handleOpenEditModal(match)} style={{ marginRight: 8, background: '#ffc107', color: '#222', border: 'none', borderRadius: 4, padding: '6px 12px', cursor: 'pointer' }}>Edit</button>
                                                <button onClick={() => handleFinishMatch(match)} style={{ background: '#e53935', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', cursor: 'pointer' }}>Finish</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Modal for creating or editing a match */}
                {showModal && (
                    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.3)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ background: '#fff', borderRadius: 10, padding: 32, minWidth: 350, maxWidth: 400, boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}>
                            <h2 style={{ marginBottom: 20 }}>{editId ? 'Edit Match' : 'Create New Match'}</h2>
                            <form onSubmit={editId ? handleEditMatch : handleCreateMatch}>
                                <div style={{ marginBottom: 12 }}>
                                    <label>Home Team *</label>
                                    <input name="homeTeam" value={form.homeTeam} onChange={handleFormChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                                </div>
                                <div style={{ marginBottom: 12 }}>
                                    <label>Away Team *</label>
                                    <input name="awayTeam" value={form.awayTeam} onChange={handleFormChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                                </div>
                                <div style={{ marginBottom: 12 }}>
                                    <label>League</label>
                                    <input name="league" value={form.league} onChange={handleFormChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                                </div>
                                <div style={{ marginBottom: 12 }}>
                                    <label>Date/Time *</label>
                                    <input name="matchTime" type="datetime-local" value={form.matchTime} onChange={handleFormChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                                </div>
                                <div style={{ marginBottom: 12 }}>
                                    <label>Home Odds *</label>
                                    <input name="oddsHome" type="number" step="0.01" value={form.oddsHome} onChange={handleFormChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                                </div>
                                <div style={{ marginBottom: 12 }}>
                                    <label>Draw Odds *</label>
                                    <input name="oddsDraw" type="number" step="0.01" value={form.oddsDraw} onChange={handleFormChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                                </div>
                                <div style={{ marginBottom: 12 }}>
                                    <label>Away Odds *</label>
                                    <input name="oddsAway" type="number" step="0.01" value={form.oddsAway} onChange={handleFormChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                                </div>
                                {formError && !editId && <div style={{ color: 'red', marginBottom: 10 }}>{formError}</div>}
                                {editError && editId && <div style={{ color: 'red', marginBottom: 10 }}>{editError}</div>}
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                                    <button type="button" onClick={handleCloseModal} style={{ background: '#eee', color: '#222', border: 'none', borderRadius: 4, padding: '8px 18px', fontWeight: 500, cursor: 'pointer' }}>Cancel</button>
                                    <button type="submit" disabled={submitting} style={{ background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, padding: '8px 18px', fontWeight: 500, cursor: 'pointer' }}>{submitting ? (editId ? 'Saving...' : 'Creating...') : (editId ? 'Save' : 'Create')}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
} 