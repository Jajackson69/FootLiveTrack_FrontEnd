import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
    const { token, loading, user } = useContext(AuthContext);

    if (loading) return <div>Loading...</div>; // ou un loader

    if (!token) return <Navigate to="/login" replace />;

    // If children is a function, call it with { user }
    if (typeof children === 'function') {
        return children({ user });
    }
    return children;
}
