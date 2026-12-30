import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const TOKEN_KEY = 'dinespot_token';

/**
 * Shared Axios client for all DineSpot modules.
 * Attaches the Sanctum Bearer token and normalizes common API error statuses.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const serverMessage = error.response?.data?.message;

    let friendlyMessage = serverMessage || 'Something went wrong. Please try again.';
    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      friendlyMessage = serverMessage || 'Please sign in to continue.';
    } else if (status === 423) {
      friendlyMessage =
        serverMessage || 'Account locked after too many failed attempts. Check your email for an unlock link.';
    } else if (status === 429) {
      friendlyMessage = serverMessage || 'Too many requests. Please wait a moment and try again.';
    }

    error.friendlyMessage = friendlyMessage;
    return Promise.reject(error);
  }
);

export { TOKEN_KEY };
export default apiClient;
