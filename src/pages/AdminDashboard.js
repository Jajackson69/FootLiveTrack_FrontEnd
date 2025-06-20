import React from 'react';
import Layout from '../components/Layout';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
    return (
        <Layout>
            <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '2rem', textAlign: 'center' }}>Admin Dashboard</h1>
                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 350, background: '#f8f9fa', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: 16 }}>Match Management</h2>
                        <ul style={{ marginLeft: 16 }}>
                            <li><Link to="/admin/matches">Manage Matches</Link></li>
                        </ul>
                        <div style={{ marginTop: 16, color: '#888' }}>
                            (Create, edit, and delete matches)
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
} 