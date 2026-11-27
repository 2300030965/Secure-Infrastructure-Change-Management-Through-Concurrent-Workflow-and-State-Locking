
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error('Missing VITE_API_BASE_URL in frontend/.env');
}

// Cognito access-token provider, registered by AuthContext.
let accessTokenProvider = null;

export function setAccessTokenProvider(provider) {
  accessTokenProvider = provider;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach the logged-in user's Cognito access token.
api.interceptors.request.use(
  async (config) => {
    const token = accessTokenProvider
      ? await accessTokenProvider()
      : null;

    if (!token) {
      throw new Error('No Cognito access token. Please log in again.');
    }

    config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Return useful API error messages.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'AWS API request failed';

    return Promise.reject(new Error(message));
  }
);

export default api;
