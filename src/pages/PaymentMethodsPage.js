// src/pages/PaymentMethodsPage.jsx
import React, { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import styles from './PaymentMethodsPage.module.css';

const PaymentMethodsPage = () => {
    const { user, token, logout } = useContext(AuthContext);
    const [methods, setMethods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        cardNumber: '',
        cardholderName: '',
        cardType: '',
        expiryDate: '',
        billingAddress: '',
    });


    const userId = user?.id;

    useEffect(() => {
        if (!token || !userId) return;

        const fetchMethods = async () => {
            try {
                const res = await fetch(`/api/payment-methods/user/${userId}`, {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (!res.ok) {
                    throw new Error(`Erreur ${res.status}`);
                }
                const data = await res.json();
                setMethods(data);
            } catch (err) {
                console.error(err);
                setError('Unable to load payment methods.');
            } finally {
                setLoading(false);
            }
        };

        fetchMethods();
    }, [token, userId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                userId,
                cardNumber: form.cardNumber,
                cardholderName: form.cardholderName,
                cardType: form.cardType,
                expiryDate: form.expiryDate,
                billingAddress: form.billingAddress,
            };
            const res = await fetch('/api/payment-methods', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });
            if (res.status !== 201 && res.status !== 200) {
                throw new Error(`Erreur ${res.status}`);
            }

            const newList = await fetch(`/api/payment-methods/user/${userId}`, {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });
            const updatedData = await newList.json();
            setMethods(updatedData);
            setIsAdding(false);
            setForm({
                cardNumber: '',
                cardholderName: '',
                cardType: '',
                expiryDate: '',
                billingAddress: '',
            });
        } catch (err) {
            console.error(err);
            setError('Failure.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Do you really want to delete ?')) return;
        try {
            const res = await fetch(`/api/payment-methods/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (res.status !== 204) {
                throw new Error(`Error ${res.status}`);
            }
            setMethods((prev) => prev.filter((m) => m.id !== id));
        } catch (err) {
            console.error(err);
            setError('Failure.');
        }
    };

    const startEditing = (method) => {
        setEditingId(method.id);
        setForm({
            cardNumber: method.cardNumber,
            cardholderName: method.cardholderName,
            cardType: method.cardType,
            expiryDate: method.expiryDate,
            billingAddress: method.billingAddress,
        });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setForm({
            cardNumber: '',
            cardholderName: '',
            cardType: '',
            expiryDate: '',
            billingAddress: '',
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                userId,
                cardNumber: form.cardNumber,
                cardholderName: form.cardholderName,
                cardType: form.cardType,
                expiryDate: form.expiryDate,
                billingAddress: form.billingAddress,
            };
            const res = await fetch(`/api/payment-methods/${editingId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });
            if (!res.ok) {
                throw new Error(`Erreur ${res.status}`);
            }
            const updatedItem = await res.json();
            setMethods((prev) =>
                prev.map((m) => (m.id === editingId ? updatedItem : m))
            );
            cancelEditing();
        } catch (err) {
            console.error(err);
            setError('Failed to update payment method.');
        }
    };

    if (!token || !userId) {
        return (
            <Layout>
                <div className={styles.message}>
                    You need to be connected to access this page
                </div>
            </Layout>
        );
    }

    if (loading) {
        return (
            <Layout>
                <div className={styles.message}>Loading…</div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>My Payment Methods</h1>
                    <button className={styles.logoutButton} onClick={logout}>
                        Logout
                    </button>
                </div>

                {error && <div className={styles.error}>{error}</div>}

                {!isAdding && editingId === null && (
                    <button
                        className={styles.addButton}
                        onClick={() => {
                            setIsAdding(true);
                            setForm({
                                cardNumber: '',
                                cardholderName: '',
                                cardType: '',
                                expiryDate: '',
                                billingAddress: '',
                            });
                        }}
                    >
                        + Add Payment Method
                    </button>
                )}

                {isAdding && editingId === null && (
                    <form className={styles.formCard} onSubmit={handleAdd}>
                        <h2 className={styles.formTitle}>New Payment Method</h2>

                        <label className={styles.label}>
                            Numéro de carte
                            <input
                                type="text"
                                name="cardNumber"
                                value={form.cardNumber}
                                onChange={handleChange}
                                required
                                className={styles.input}
                                placeholder="1234 5678 1234 5678"
                            />
                        </label>

                        <label className={styles.label}>
                            Titulaire
                            <input
                                type="text"
                                name="cardholderName"
                                value={form.cardholderName}
                                onChange={handleChange}
                                required
                                className={styles.input}
                                placeholder="Nom Prénom"
                            />
                        </label>

                        <label className={styles.label}>
                            Type de carte
                            <select
                                name="cardType"
                                value={form.cardType}
                                onChange={handleChange}
                                required
                                className={styles.select}
                            >
                                <option value="">-- Sélectionnez --</option>
                                <option value="VISA">VISA</option>
                                <option value="MASTERCARD">MasterCard</option>
                                <option value="AMEX">AMEX</option>
                                <option value="OTHER">Autre</option>
                            </select>
                        </label>

                        <label className={styles.label}>
                            Date d’expiration
                            <input
                                type="month"
                                name="expiryDate"
                                value={form.expiryDate}
                                onChange={handleChange}
                                required
                                className={styles.input}
                            />
                        </label>

                        <label className={styles.label}>
                            Adresse de facturation
                            <input
                                type="text"
                                name="billingAddress"
                                value={form.billingAddress}
                                onChange={handleChange}
                                required
                                className={styles.input}
                                placeholder="123 Example St, 10001 New York"
                            />
                        </label>

                        <div className={styles.formActions}>
                            <button type="submit" className={styles.saveButton}>
                                Save
                            </button>
                            <button
                                type="button"
                                className={styles.cancelButton}
                                onClick={() => setIsAdding(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                <div className={styles.listContainer}>
                    {methods.map((m) => (
                        <div key={m.id} className={styles.card}>
                            {editingId === m.id ? (
                                <form className={styles.formCard} onSubmit={handleUpdate}>
                                    <h2 className={styles.formTitle}>Edit Payment Method</h2>

                                    <label className={styles.label}>
                                        Card Number
                                        <input
                                            type="text"
                                            name="cardNumber"
                                            value={form.cardNumber}
                                            onChange={handleChange}
                                            required
                                            className={styles.input}
                                        />
                                    </label>

                                    <label className={styles.label}>
                                        Cardholder Name
                                        <input
                                            type="text"
                                            name="cardholderName"
                                            value={form.cardholderName}
                                            onChange={handleChange}
                                            required
                                            className={styles.input}
                                        />
                                    </label>

                                    <label className={styles.label}>
                                        Card Type
                                        <select
                                            name="cardType"
                                            value={form.cardType}
                                            onChange={handleChange}
                                            required
                                            className={styles.select}
                                        >
                                            <option value="">-- Select --</option>
                                            <option value="VISA">VISA</option>
                                            <option value="MASTERCARD">MasterCard</option>
                                            <option value="AMEX">AMEX</option>
                                            <option value="OTHER">Other</option>
                                        </select>
                                    </label>

                                    <label className={styles.label}>
                                        Expiry Date
                                        <input
                                            type="month"
                                            name="expiryDate"
                                            value={form.expiryDate}
                                            onChange={handleChange}
                                            required
                                            className={styles.input}
                                        />
                                    </label>

                                    <label className={styles.label}>
                                        Billing Address
                                        <input
                                            type="text"
                                            name="billingAddress"
                                            value={form.billingAddress}
                                            onChange={handleChange}
                                            required
                                            className={styles.input}
                                        />
                                    </label>

                                    <div className={styles.formActions}>
                                        <button type="submit" className={styles.saveButton}>
                                            Save
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.cancelButton}
                                            onClick={cancelEditing}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoLabel}>Card:</span>
                                        <span className={styles.infoValue}>
                      **** **** **** {m.cardNumber.slice(-4)}
                    </span>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoLabel}>Cardholder:</span>
                                        <span className={styles.infoValue}>{m.cardholderName}</span>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoLabel}>Type:</span>
                                        <span className={styles.infoValue}>{m.cardType}</span>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoLabel}>Expires:</span>
                                        <span className={styles.infoValue}>{m.expiryDate}</span>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.infoLabel}>Address:</span>
                                        <span className={styles.infoValue}>{m.billingAddress}</span>
                                    </div>

                                    <div className={styles.cardActions}>
                                        <button
                                            className={styles.editButton}
                                            onClick={() => startEditing(m)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className={styles.deleteButton}
                                            onClick={() => handleDelete(m.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
};

export default PaymentMethodsPage;
