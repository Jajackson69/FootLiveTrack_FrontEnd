import axios from 'axios';

const API_URL = 'http://localhost:8080/api';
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

export const deleteMatch = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/matches/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error deleting match with ID ${id}`, error);
        throw error;
    }
};
