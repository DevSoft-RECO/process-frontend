import axios from 'axios';

// Cliente para endpoints públicos de la App Madre (sin inyección de tokens desde JS)
const motherApi = axios.create({
    baseURL: import.meta.env.VITE_MOTHER_API_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

export default motherApi;
