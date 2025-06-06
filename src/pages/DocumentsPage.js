import React, { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import styles from './DocumentsPage.module.css';

const DocumentsPage = () => {
    const { user, token, logout } = useContext(AuthContext);
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedType, setSelectedType] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const userId = user?.id;

    useEffect(() => {
        if (!token || !userId) return;

        const fetchDocs = async () => {
            try {
                const res = await fetch(`/api/documents/user/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!res.ok) throw new Error(`Error ${res.status}`);
                const data = await res.json();
                setDocs(data);
            } catch (err) {
                console.error(err);
                setError('Failed to load documents.');
            } finally {
                setLoading(false);
            }
        };

        fetchDocs();
    }, [token, userId]);

    const handleTypeChange = (e) => setSelectedType(e.target.value);
    const handleFileChange = (e) => setSelectedFile(e.target.files[0]);

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!selectedType || !selectedFile) {
            setError('Please select a type and a file.');
            return;
        }
        setIsUploading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('userId', userId);
            formData.append('type', selectedType);
            formData.append('file', selectedFile);

            const res = await fetch('/api/documents', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });
            if (res.status !== 201 && res.status !== 200) {
                throw new Error(`Error ${res.status}`);
            }

            const updatedRes = await fetch(`/api/documents/user/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const updatedData = await updatedRes.json();
            setDocs(updatedData);
            setSelectedType('');
            setSelectedFile(null);
        } catch (err) {
            console.error(err);
            setError('Failed to upload document.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this document?')) return;
        try {
            const res = await fetch(`/api/documents/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.status !== 204) {
                throw new Error(`Error ${res.status}`);
            }
            setDocs((prev) => prev.filter((d) => d.id !== id));
        } catch (err) {
            console.error(err);
            setError('Failed to delete document.');
        }
    };

    if (!token || !userId) {
        return (
            <Layout>
                <div className={styles.message}>You must be logged in to access this page.</div>
            </Layout>
        );
    }

    if (loading) {
        return (
            <Layout>
                <div className={styles.message}>Loading...</div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>My Documents</h1>
                    <button className={styles.logoutButton} onClick={logout}>
                        Logout
                    </button>
                </div>

                {error && <div className={styles.error}>{error}</div>}

                <form className={styles.uploadForm} onSubmit={handleUpload}>
                    <h2 className={styles.formTitle}>Add a Document</h2>

                    <label className={styles.label}>
                        Document Type
                        <select
                            name="type"
                            value={selectedType}
                            onChange={handleTypeChange}
                            required
                            className={styles.select}
                        >
                            <option value="">-- Select --</option>
                            <option value="IdentityVerification">Identity Verification Document</option>
                            <option value="ProofOfIdentity">Proof Of Identity</option>
                        </select>
                    </label>

                    <label className={styles.label}>
                        File
                        <input
                            type="file"
                            name="file"
                            onChange={handleFileChange}
                            required
                            className={styles.input}
                        />
                    </label>

                    <div className={styles.formActions}>
                        <button type="submit" className={styles.uploadButton} disabled={isUploading}>
                            {isUploading ? 'Uploading...' : 'Upload'}
                        </button>
                    </div>
                </form>

                <div className={styles.listContainer}>
                    {docs.map((d) => (
                        <div key={d.id} className={styles.card}>
                            <div className={styles.infoRow}>
                                <span className={styles.infoLabel}>Type:</span>
                                <span className={styles.infoValue}>
                                    {d.type === 'IdentityVerification'
                                        ? 'Identity Verification Document'
                                        : 'Proof Of Identity'}
                                </span>
                            </div>
                            <div className={styles.infoRow}>
                                <span className={styles.infoLabel}>File Name:</span>
                                <span className={styles.infoValue}>
                                    <a
                                        href={`/api/documents/download/${d.id}`}
                                        className={styles.downloadLink}
                                    >
                                        {d.filename}
                                    </a>
                                </span>
                            </div>
                            <div className={styles.infoRow}>
                                <span className={styles.infoLabel}>Date:</span>
                                <span className={styles.infoValue}>
                                    {new Date(d.uploadDate).toLocaleDateString()}
                                </span>
                            </div>
                            <button
                                className={styles.deleteButton}
                                onClick={() => handleDelete(d.id)}
                            >
                                Delete
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
};

export default DocumentsPage;