import axios from 'axios';

/**
 * In development Vite proxies `/api` to http://localhost:5100.
 * Set VITE_API_URL for split deployments (e.g. https://api.ambra.example/api).
 */
export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const REQUEST_TIMEOUT_MS = 15_000;

export const AUTH_UNAUTHORIZED_EVENT = 'ambra:unauthorized';

// The HTTP-only cookie is the primary session. The bearer token is kept only
// in memory (never localStorage) for API clients and cross-origin setups.
let accessToken = null;

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getAccessToken = () => accessToken;

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ── Request interceptor: attach bearer token when one is held in memory ──
api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

const isCredentialAttempt = (url = '') => /\/auth\/(login|register|logout)$/.test(url);

// ── Response interceptor: normalize errors and broadcast expired sessions ──
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? null;
    const data = error.response?.data;
    const isTimeout = error.code === 'ECONNABORTED';
    const isNetworkError = !error.response;

    let message = data?.message;
    if (!message && isTimeout) {
      message = 'The request timed out. Please try again.';
    }
    if (!message && isNetworkError) {
      message = 'Unable to reach the AMBRA server. Please check your connection and try again.';
    }
    if (!message) {
      message = 'Something went wrong. Please try again.';
    }

    const normalized = Object.assign(new Error(message), {
      status,
      code: data?.code || error.code || 'REQUEST_FAILED',
      message,
      errors: Array.isArray(data?.errors) ? data.errors : [],
      isNetworkError,
      isTimeout,
      original: error,
    });

    // A rejected token for an already signed-in user should clear client auth state.
    if (status === 401 && !isCredentialAttempt(error.config?.url) && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT, { detail: normalized }));
    }

    return Promise.reject(normalized);
  },
);

/**
 * Convenience helper for rendering field-level validation errors from the API.
 */
export const fieldErrorsToMap = (errors = []) => errors.reduce((accumulator, entry) => {
  if (entry?.field) {
    accumulator[entry.field] = entry.message;
  }
  return accumulator;
}, {});

export default api;
