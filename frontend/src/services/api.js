import axios from 'axios';

const configuredBaseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const configuredOrigins = (import.meta.env.VITE_API_ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

let safeBaseURL = 'http://localhost:5000/api';
try {
    const parsed = new URL(configuredBaseURL);
    const allowedOrigins = configuredOrigins.length ? configuredOrigins : [parsed.origin];
    if (!['http:', 'https:'].includes(parsed.protocol) || !allowedOrigins.includes(parsed.origin)) {
        throw new Error('API origin is not in the configured allowlist.');
    }
    safeBaseURL = parsed.toString().replace(/\/$/, '');
} catch (error) {
    console.error('Invalid API configuration:', error.message);
}

const API = axios.create({
    baseURL: safeBaseURL,
    withCredentials: true,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' }
});

export default API;
