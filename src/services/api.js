import axios from 'axios';

const API_URL = `${process.env.REACT_APP_API_URL}/api`;
const USER_API_URL = `${process.env.REACT_APP_API_URL}/users`;


axios.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('authToken');
        const expiration = sessionStorage.getItem('tokenExpiration');
        const now = new Date().getTime();

        if (token && expiration) {
            if (now > expiration) {

                sessionStorage.removeItem('authToken');
                sessionStorage.removeItem('tokenExpiration');
                sessionStorage.removeItem('userData');
                return Promise.reject(new Error('Token expired. Please log in again.'));
            } else {

                config.headers['Authorization'] = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


export const registerUser = async (userData) => {
    try {
        console.log('API call: Attempting to register user with data structure:', Object.keys(userData));
        const response = await axios.post(`${USER_API_URL}/register`, userData);
        console.log('API call: Registration successful, response:', response.data);
        return response.data;
    } catch (error) {
        console.error('API call: Error registering user', error);

        if (error.response) {
            console.error('API call: Error response data:', error.response.data);
            console.error('API call: Error response status:', error.response.status);
            console.error('API call: Error response headers:', error.response.headers);
        } else if (error.request) {
            console.error('API call: No response received:', error.request);
        } else {
            console.error('API call: Error message:', error.message);
        }

        throw error;
    }
};

export const loginUser = async (email, password) => {
    try {
        const response = await axios.post(`${USER_API_URL}/login`, { email, password });

        sessionStorage.setItem('authToken', response.data.token);

        const expiresIn = response.data.expiresIn || 24 * 60 * 60 * 1000; // 24h ms
        const expirationTime = new Date().getTime() + expiresIn;
        sessionStorage.setItem('tokenExpiration', expirationTime);

        if (response.data.user) {
            sessionStorage.setItem('userData', JSON.stringify(response.data.user));
        }

        return response.data;
    } catch (error) {
        console.error('Error logging in', error);
        if (error.response) {
            console.error('Response data:', error.response.data);
            console.error('Status code:', error.response.status);
            throw new Error(error.response.data.message || 'Invalid credentials');
        } else if (error.request) {
            throw new Error('No response from server. Please try again later.');
        } else {
            throw new Error('Error setting up request. Please try again.');
        }
    }
};

export const verifyUser = async (token) => {
    try {
        const response = await axios.get(`${USER_API_URL}/verify/${token}`);
        return response.data;
    } catch (error) {
        console.error('Error verifying user', error);
        throw error;
    }
};

export const checkEmailExists = async (email) => {
    try {
        const response = await axios.get(`${USER_API_URL}/check-email`, {
            params: { email }
        });
        return response.data;
    } catch (error) {
        console.error('Error checking email', error);
        throw error;
    }
};

export const getCurrentUser = async () => {
    console.log('getCurrentUser called');
    try {
        const token = sessionStorage.getItem('authToken');
        console.log('Token from sessionStorage:', token ? 'Token exists' : 'No token found');
        
        if (!token) {
            const error = new Error('No authentication token available');
            error.code = 'NO_TOKEN';
            throw error;
        }

        // Vérifier si le token a expiré
        const expiration = sessionStorage.getItem('tokenExpiration');
        if (expiration) {
            const expirationTime = parseInt(expiration);
            const currentTime = new Date().getTime();
            if (currentTime > expirationTime) {
                console.warn('Token has expired');
                const error = new Error('Authentication token has expired');
                error.code = 'TOKEN_EXPIRED';
                throw error;
            }
        }

        const config = {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            timeout: 10000 // 10 secondes de timeout
        };

        console.log('Fetching user data from:', `${USER_API_URL}/me`);
        const response = await axios.get(`${USER_API_URL}/me`, config);
        
        console.log('User data received:', response.data);
        
        if (!response.data) {
            const error = new Error('No user data received');
            error.code = 'NO_USER_DATA';
            throw error;
        }
        
        // Mettre à jour le sessionStorage avec les nouvelles données
        sessionStorage.setItem('userData', JSON.stringify(response.data));
        
        return response.data;
        
    } catch (error) {
        console.error('Error in getCurrentUser:', {
            message: error.message,
            code: error.code,
            response: error.response ? {
                status: error.response.status,
                statusText: error.response.statusText,
                data: error.response.data
            } : 'No response',
            request: error.request ? 'Request was made but no response received' : 'No request was made'
        });
        
        // Nettoyer les données de session en cas d'erreur d'authentification
        if (error.response && error.response.status === 401) {
            console.log('Clearing session data due to 401 Unauthorized');
            sessionStorage.removeItem('authToken');
            sessionStorage.removeItem('tokenExpiration');
            sessionStorage.removeItem('userData');
        }
        
        // Propager l'erreur avec plus de contexte
        const enhancedError = new Error(error.message || 'Failed to fetch user data');
        enhancedError.code = error.code || (error.response ? 'API_ERROR' : 'NETWORK_ERROR');
        enhancedError.status = error.response?.status;
        throw enhancedError;
    }
};

// Match APIs
export const fetchMatches = async () => {
    try {
        const response = await axios.get(`${API_URL}/matches`);
        return response.data;
    } catch (error) {
        console.error('Error fetching matches', error);
        throw error;
    }
};

export const fetchMatchById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/matches/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching match with ID ${id}`, error);
        throw error;
    }
};

export const getAllMatches = async () => {
    try {
        const response = await axios.get(`${API_URL}/matches/all`);
        return response.data;
    } catch (error) {
        console.error('Error fetching all matches', error);
        throw error;
    }
};

export const getMatchById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/matches/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching match with ID ${id}`, error);
        throw error;
    }
};

export const fetchLiveMatches = async () => {
    try {
        const response = await axios.get(`${API_URL}/matches/live`);
        return response.data;
    } catch (error) {
        console.error('Error fetching live matches', error);
        throw error;
    }
};

export const createMatch = async (matchData) => {
    try {
        const response = await axios.post(`${API_URL}/matches`, matchData);
        return response.data;
    } catch (error) {
        console.error('Error creating match', error);
        throw error;
    }
};

export const updateMatch = async (id, matchData) => {
    try {
        const response = await axios.put(`${API_URL}/matches/${id}`, matchData);
        return response.data;
    } catch (error) {
        console.error(`Error updating match with ID ${id}`, error);
        throw error;
    }
};

export const deleteMatch = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/matches/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error deleting match with ID ${id}`, error);
        // Forward backend error message if available
        throw error.response?.data?.message || error;
    }
};

// Balance APIs
export const getBalance = async (userId) => {
    try {
        const response = await axios.get(`${API_URL}/balance/${userId}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching balance for user ID ${userId}`, error);
        throw error;
    }
};

export const addFunds = async (userId, amount) => {
    try {
        const response = await axios.post(`${API_URL}/balance/add`, { userId, amount });
        return response.data;
    } catch (error) {
        console.error('Error adding funds', error);
        throw error;
    }
};

export const withdrawFunds = async (userId, amount) => {
    try {
        const response = await axios.post(`${API_URL}/balance/withdraw`, { userId, amount });
        return response.data;
    } catch (error) {
        console.error('Error withdrawing funds', error);
        throw error;
    }
};

export const depositWithPaymentMethod = async (userId, paymentMethodId, amount) => {
    try {
        const response = await axios.post(`${API_URL}/balance/deposit`, { userId, paymentMethodId, amount });
        return response.data;
    } catch (error) {
        console.error('Error depositing with payment method', error);
        throw error;
    }
};

// Payment Method APIs
export const createPaymentMethod = async (paymentMethodData) => {
    try {
        const response = await axios.post(`${API_URL}/payment-methods`, paymentMethodData);
        return response.data;
    } catch (error) {
        console.error('Error creating payment method', error);
        throw error;
    }
};

export const getPaymentMethodsByUserId = async (userId) => {
    try {
        const response = await axios.get(`${API_URL}/payment-methods/user/${userId}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching payment methods for user ID ${userId}`, error);
        throw error;
    }
};

export const getPaymentMethodById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/payment-methods/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching payment method with ID ${id}`, error);
        throw error;
    }
};

// Bet APIs
/**
 * Place a bet (Match Result or Total Goals)
 * @param {Object} betData - Bet data to send to backend
 *   For Match Result: { matchId, betType: 'HOME_WIN'|'DRAW'|'AWAY_WIN', amount }
 *   For Total Goals: { matchId, betType: 'TOTAL_GOALS', amount, totalGoalsValue, overUnderSelection }
 * @returns {Promise<Object>} Bet response from backend
 */
export const placeBet = async (betData) => {
    try {
        const response = await axios.post(`${API_URL}/bets`, betData);
        return response.data;
    } catch (error) {
        console.error('Error placing bet', error);
        throw error;
    }
};

export const getUserBets = async (userId) => {
    try {
        const response = await axios.get(`${API_URL}/bets/user/${userId}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching bets for user ID ${userId}`, error);
        throw error;
    }
};

export const getBetById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/bets/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching bet with ID ${id}`, error);
        throw error;
    }
};

export const getActiveBets = async (userId) => {
    try {
        const response = await axios.get(`${API_URL}/bets/active/${userId}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching active bets for user ID ${userId}`, error);
        throw error;
    }
};

export const getFinishedBets = async (userId) => {
    try {
        const response = await axios.get(`${API_URL}/bets/finished/${userId}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching finished bets for user ID ${userId}`, error);
        throw error;
    }
};

export const getWonBets = async (userId) => {
    try {
        const response = await axios.get(`${API_URL}/bets/won/${userId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching won bets', error);
        throw error;
    }
};

export const getUserProfile = async () => {
    console.log('getUserProfile called');
    try {
        const token = sessionStorage.getItem('authToken');
        console.log('Token from sessionStorage:', token ? 'Token exists' : 'No token found');
        
        if (!token) {
            const error = new Error('No authentication token available');
            error.code = 'NO_TOKEN';
            throw error;
        }

        // Vérifier si le token a expiré
        const expiration = sessionStorage.getItem('tokenExpiration');
        if (expiration) {
            const expirationTime = parseInt(expiration);
            const currentTime = new Date().getTime();
            if (currentTime > expirationTime) {
                console.warn('Token has expired');
                const error = new Error('Authentication token has expired');
                error.code = 'TOKEN_EXPIRED';
                throw error;
            }
        }

        const config = {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            timeout: 10000 // 10 secondes de timeout
        };

        console.log('Fetching user profile from:', `${USER_API_URL}/profile`);
        const response = await axios.get(`${USER_API_URL}/profile`, config);
        
        console.log('User profile received:', response.data);
        
        if (!response.data) {
            const error = new Error('No user profile data received');
            error.code = 'NO_PROFILE_DATA';
            throw error;
        }
        
        // Mettre à jour le sessionStorage avec les nouvelles données de profil
        sessionStorage.setItem('userProfile', JSON.stringify(response.data));
        
        return response.data;
        
    } catch (error) {
        console.error('Error in getUserProfile:', {
            message: error.message,
            code: error.code,
            response: error.response ? {
                status: error.response.status,
                statusText: error.response.statusText,
                data: error.response.data
            } : 'No response',
            request: error.request ? 'Request was made but no response received' : 'No request was made'
        });
        
        // Nettoyer les données de session en cas d'erreur d'authentification
        if (error.response && error.response.status === 401) {
            console.log('Clearing session data due to 401 Unauthorized');
            sessionStorage.removeItem('authToken');
            sessionStorage.removeItem('tokenExpiration');
            sessionStorage.removeItem('userData');
            sessionStorage.removeItem('userProfile');
        }
        
        // Propager l'erreur avec plus de contexte
        const enhancedError = new Error(error.message || 'Failed to fetch user profile');
        enhancedError.code = error.code || (error.response ? 'API_ERROR' : 'NETWORK_ERROR');
        enhancedError.status = error.response?.status;
        throw enhancedError;
    }
};

// Leaderboard API
export const fetchLeaderboard = async () => {
    try {
        const response = await axios.get(`${API_URL}/leaderboard`);
        return response.data;
    } catch (error) {
        console.error('Error fetching leaderboard', error);
        throw error;
    }
};

export const fetchAllBets = async () => {
    try {
        const response = await axios.get(`${API_URL}/bets/all`);
        return response.data;
    } catch (error) {
        console.error('Error fetching all bets', error);
        throw error;
    }
};
