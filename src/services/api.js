import axios from 'axios';

const API_URL = 'http://localhost:8080/api';
const USER_API_URL = 'http://localhost:8080/users';

// Add token during requests and check expiration
axios.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('authToken');
        const expiration = sessionStorage.getItem('tokenExpiration');
        const now = new Date().getTime();

        if (token && expiration) {
            if (now > expiration) {
                // Token expired, remove from storage and reject request
                sessionStorage.removeItem('authToken');
                sessionStorage.removeItem('tokenExpiration');
                sessionStorage.removeItem('userData');
                return Promise.reject(new Error('Token expired. Please log in again.'));
            } else {
                // Token valid, add to headers
                config.headers['Authorization'] = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Authentication APIs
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
    try {
        const token = sessionStorage.getItem('authToken');
        if (!token) {
            console.error('No auth token found in sessionStorage');
            throw new Error('No authentication token available');
        }

        const config = {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };

        console.log('Making API request to fetch current user with token');
        const response = await axios.get(`${USER_API_URL}/me`, config);
        console.log('Current user data received:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error fetching current user', error);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
        throw error;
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
        throw error;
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
        console.error(`Error fetching won bets for user ID ${userId}`, error);
        throw error;
    }
};
