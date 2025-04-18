import axios from 'axios';

const API_URL = 'http://localhost:8080/api';
const USER_API_URL = 'http://localhost:8080/users';

// Ajouter un intercepteur pour inclure le token dans les requêtes
axios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Fonction de login
export const loginUser = async (email, password) => {
    try {
        const response = await axios.post(`${USER_API_URL}/login`, { email, password });
        // Sauvegarder le token dans le localStorage
        localStorage.setItem('authToken', response.data.token);
        return response.data;
    } catch (error) {
        console.error('Error logging in', error);
        throw error;
    }
};

// Fonction pour récupérer tous les matchs
export const fetchMatches = async () => {
    try {
        const response = await axios.get(`${API_URL}/matches`);
        return response.data;
    } catch (error) {
        console.error('Error fetching matches', error);
        throw error;
    }
};

// Fonction pour récupérer un match par ID
export const fetchMatchById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/matches/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching match with ID ${id}`, error);
        throw error;
    }
};

// Fonction pour récupérer les matchs en direct
export const fetchLiveMatches = async () => {
    try {
        const response = await axios.get(`${API_URL}/matches/live`);
        return response.data;
    } catch (error) {
        console.error('Error fetching live matches', error);
        throw error;
    }
};

// Fonction pour créer un nouveau match
export const createMatch = async (matchData) => {
    try {
        const response = await axios.post(`${API_URL}/matches`, matchData);
        return response.data;
    } catch (error) {
        console.error('Error creating match', error);
        throw error;
    }
};

// Fonction pour supprimer un match
export const deleteMatch = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/matches/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error deleting match with ID ${id}`, error);
        throw error;
    }
};
