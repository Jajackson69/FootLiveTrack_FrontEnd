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
                timeLeft: (expirationTime - currentTime) / 1000 / 60,
                isExpired
            });
            
            return isExpired;
        } catch (error) {
            console.error('Error checking token expiration:', error);
            return true;
        }
    };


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
                

                if (storedUser) {
                    try {
                        const userData = JSON.parse(storedUser);
                        console.log('Using stored user data:', userData);
                        setUser(userData);
                    } catch (e) {
                        console.error('Error parsing stored user data', e);
                    }
                }
                

                console.log('Fetching fresh user data from server');
                await fetchUserData();
            } else if (storedToken && isTokenExpired()) {

                console.log('Token expired, logging out');
                clearAuthData();
            } else {
                console.log('No valid token found, user is not authenticated');
            }
            
            setLoading(false);
        };
        
        initAuth();
        

        const tokenCheckInterval = setInterval(() => {
            if (token && isTokenExpired()) {
                console.log('Token expired during session, logging out');
                clearAuthData();
            }
        }, 60000); // Check every minute
        

        const userDataRefreshInterval = setInterval(() => {
            if (token && isAuthenticated && !isTokenExpired()) {
                console.log('Refreshing user data');
                fetchUserData();
            }
        }, 300000); // Refresh every 5 minutes
        
        return () => {
            clearInterval(tokenCheckInterval);
            clearInterval(userDataRefreshInterval);
        };
    }, []);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            console.log('Fetching current user data from API');
            const userData = await getCurrentUser();
            console.log('User data received:', userData);
            
            if (userData) {
                setUser(userData);
                setIsAuthenticated(true);

                sessionStorage.setItem('userData', JSON.stringify(userData));
                console.log('User data stored in sessionStorage');
                return userData;
            } else {
                console.error('Received empty user data from API');
                return null;
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
            console.error('Error details:', error.response || error.message || error);
            
            if (error.response && error.response.status === 401) {
                console.log('Unauthorized error (401), clearing auth data');
                clearAuthData();
            } else {
                console.log('Non-auth related error, keeping auth state');
            }
            return null;
        } finally {
            setLoading(false);
        }
    };

    const login = async (t, userData = null, expiresIn = null) => {
        sessionStorage.setItem('authToken', t);

        const expiration = expiresIn || 24 * 60 * 60 * 1000;
        const expirationTime = new Date().getTime() + expiration;
        sessionStorage.setItem('tokenExpiration', expirationTime);

        setToken(t);
        setIsAuthenticated(true);


        let userInfo = userData;
        if (!userData) {
            userInfo = await fetchUserData();
        } else {
            sessionStorage.setItem('userData', JSON.stringify(userData));
            setUser(userData);
        }


        const role = userInfo?.role?.toLowerCase();
        if (role === 'admin') {
            navigate('/dashboard');
        } else {
            navigate('/home');
        }
        
        return userInfo;
    };

    const clearAuthData = () => {
        console.log('Clearing all authentication data');
        

        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('tokenExpiration');
        sessionStorage.removeItem('userData');
        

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
            fetchUserData,
            isTokenExpired
        }}>
            {children}
        </AuthContext.Provider>
    );
}
