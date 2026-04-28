import axios from 'axios';
import { getToken } from './auth';

const API_URL = 'http://localhost:5002';

const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${getToken()}` }
});

// Événements
export const getMyEvents = async () => {
    try {
        const response = await axios.get(`${API_URL}/events`, getAuthHeaders());
        return response.data;
    } catch (error) {
        console.error('Error fetching events:', error);
        return { results: [] };
    }
};

export const getEventById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/events/${id}`, getAuthHeaders());
        return response.data;
    } catch (error) {
        console.error('Error fetching event:', error);
        return { event: null, invitations: [] };
    }
};

export const createEvent = async (eventData) => {
    try {
        const response = await axios.post(`${API_URL}/events`, eventData, getAuthHeaders());
        return response.data;
    } catch (error) {
        console.error('Error creating event:', error);
        throw error.response?.data || { error: 'Erreur' };
    }
};

export const deleteEvent = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/events/${id}`, getAuthHeaders());
        return response.data;
    } catch (error) {
        console.error('Error deleting event:', error);
        throw error.response?.data || { error: 'Erreur' };
    }
};

// Données externes (proxy via events-app backend)
export const fetchRecommendations = async () => {
    try {
        const response = await axios.get(`${API_URL}/recommendations`, getAuthHeaders());
        return response.data;
    } catch (error) {
        console.error('Error fetching recommendations:', error);
        return { results: [] };
    }
};

export const fetchNetwork = async () => {
    try {
        const response = await axios.get(`${API_URL}/connections`, getAuthHeaders());
        return response.data;
    } catch (error) {
        console.error('Error fetching network:', error);
        return { results: [] };
    }
};

// Invitations reçues
export const getMyInvitations = async () => {
    try {
        const response = await axios.get(`${API_URL}/events/invitations/me`, getAuthHeaders());
        return response.data;
    } catch (error) {
        console.error('Error fetching invitations:', error);
        return { results: [] };
    }
};

export const respondToInvitation = async (invitationId, status) => {
    try {
        const response = await axios.put(
            `${API_URL}/events/invitations/${invitationId}`,
            { status },
            getAuthHeaders()
        );
        return response.data;
    } catch (error) {
        console.error('Error responding to invitation:', error);
        throw error.response?.data || { error: 'Erreur' };
    }
};
