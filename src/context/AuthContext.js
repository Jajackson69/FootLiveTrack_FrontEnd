import React, { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../services/api';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const navigate = useNavigate();

    // Check if token is expired
    const isTokenExpired = () => {
        try {
            const expiration = sessionStorage.getItem('tokenExpiration');
            if (!expiration) {
                console.log('No token expiration found in sessionStorage');
                return true;
            }
            
            const expirationTime = parseInt(expiration);
            const currentTime = new Date().getTime();
            const isExpired = currentTime > expirationTime;
            
            console.log('Token expiration check:', {
                expirationTime,
                currentTime,
                timeLeft: (expirationTime - currentTime) / 1000 / 60, // minutes left
                isExpired
            });
            
            return isExpired;
        } catch (error) {
            console.error('Error checking token expiration:', error);
            return true; // Consider expired on error
        }
    };

    // Initialize auth state from sessionStorage
    useEffect(() => {
        const initAuth = async () => {
            const storedToken = sessionStorage.getItem('authToken');
            const storedUser = sessionStorage.getItem('userData');
            
            console.log('Auth initialization - Token exists:', !!storedToken);
            console.log('Auth initialization - Token expiration:', sessionStorage.getItem('tokenExpiration'));
            console.log('Auth initialization - Current time:', new Date().getTime());
            console.log('Auth initialization - Token expired:', storedToken ? isTokenExpired() : 'No token');
            
            if (storedToken && !isTokenExpired()) {
                console.log('Valid token found, setting authentication state');
                setToken(storedToken);
                setIsAuthenticated(true);
                
                // Try to use stored user data first for faster UI loading
                if (storedUser) {
                    try {
                        const userData = JSON.parse(storedUser);
                        console.log('Using stored user data:', userData);
                        setUser(userData);
                    } catch (e) {
                        console.error('Error parsing stored user data', e);
                    }
                }
                
                // Then fetch fresh user data from the server
                console.log('Fetching fresh user data from server');
                await fetchUserData();
            } else if (storedToken && isTokenExpired()) {
                // Token expired, clear auth state
                console.log('Token expired, logging out');
                clearAuthData();
            } else {
                console.log('No valid token found, user is not authenticated');
            }
            
            setLoading(false);
        };
        
        initAuth();
        
        // Set up a timer to check token expiration periodically
        const tokenCheckInterval = setInterval(() => {
            if (token && isTokenExpired()) {
                console.log('Token expired during session, logging out');
                clearAuthData();
            }
        }, 60000); // Check every minute
        
        return () => clearInterval(tokenCheckInterval);
    }, []);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            console.log('Fetching current user data from API');
            const userData = await getCurrentUser();
            console.log('User data received:', userData);
            
            if (userData) {
                setUser(userData);
                // Update stored user data
                sessionStorage.setItem('userData', JSON.stringify(userData));
                console.log('User data stored in sessionStorage');
            } else {
                console.error('Received empty user data from API');
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
            console.error('Error details:', error.response || error.message || error);
            
            // If token is invalid, clear auth state
            if (error.response && error.response.status === 401) {
                console.log('Unauthorized error (401), clearing auth data');
                clearAuthData();
            } else {
                // For other errors, don't clear auth - might be a temporary network issue
                console.log('Non-auth related error, keeping auth state');
            }
        } finally {
            setLoading(false);
        }
    };

    const login = (t, userData = null, expiresIn = null) => {
        sessionStorage.setItem('authToken', t);

        const expiration = expiresIn || 24 * 60 * 60 * 1000;
        const expirationTime = new Date().getTime() + expiration;
        sessionStorage.setItem('tokenExpiration', expirationTime);

        if (userData) {
            sessionStorage.setItem('userData', JSON.stringify(userData));
            setUser(userData);
        }

        setToken(t);
        setIsAuthenticated(true);

        if (!userData) {
            fetchUserData();
        }

        // 🔥 Redirection dynamique selon le rôle
        const role = userData?.role?.toLowerCase(); // par exemple: 'admin' ou 'user'
        if (role === 'admin') {
            navigate('/dashboard');
        } else {
            navigate('/home');
        }
    };

    const clearAuthData = () => {
        console.log('Clearing all authentication data');
        
        // Nettoyer le sessionStorage
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('tokenExpiration');
        sessionStorage.removeItem('userData');
        
        // Ru00e9initialiser l'u00e9tat local
        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
        
        console.log('Authentication data cleared successfully');
    };
    
    const logout = () => {
        clearAuthData();
        navigate('/login');
    };

    const updateUser = (userData) => {
        setUser(userData);
    };

    return (
        <AuthContext.Provider value={{ 
            token, 
            user, 
            loading, 
            isAuthenticated, 
            login, 
            logout,
            fetchUserData, // Expose this to allow manual refresh of user data
            isTokenExpired // Expose this to allow components to check token status
        }}>
            {children}
        </AuthContext.Provider>
    );
}
