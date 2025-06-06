import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RegistrationPage from './pages/RegistrationPage';
import Dashboard from './pages/Dashboard';
import MatchesPage from './pages/MatchesPage';
import MatchDetailPage from './pages/MatchDetailPage';
import AccountPage from './pages/AccountPage';
import HomePage from './pages/HomePage';
import BetsPage from './pages/BetsPage';
import ProfilePage from './pages/ProfilePage';
import PaymentMethodsPage from "./pages/PaymentMethodsPage";
import documentsPage from "./pages/DocumentsPage";
import DocumentsPage from "./pages/DocumentsPage";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<LoginPage />} />
                    <Route path="/landing" element={<Navigate to="/" replace />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/registration" element={<RegistrationPage />} />

                    <Route
                        path="/home"
                        element={
                            <ProtectedRoute>
                                <HomePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <ProfilePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/documents"
                        element={
                            <ProtectedRoute>
                                <DocumentsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/payment-methods"
                        element={
                            <ProtectedRoute>
                                <PaymentMethodsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/matches"
                        element={
                            <ProtectedRoute>
                                <MatchesPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/matches/:id"
                        element={
                            <ProtectedRoute>
                                <MatchDetailPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/bets"
                        element={
                            <ProtectedRoute>
                                <BetsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/account"
                        element={
                            <ProtectedRoute>
                                <AccountPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* fallback */}
                    <Route path="*" element={<LoginPage/>} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
