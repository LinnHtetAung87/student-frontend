import axios from 'axios';
import { normalizeApiBase } from './helpers.js';

// Single source of truth for the backend base URL (trailing slashes trimmed,
// so `${API_BASE_URL}/api/...` never becomes a double-slash URL).
export const API_BASE_URL = normalizeApiBase(import.meta.env.VITE_REACT_APP_API_BASE_URL);

// Token may live in localStorage ("Remember me") or sessionStorage (this tab only).
export const getToken = () => {
  try {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  } catch {
    return null;
  }
};

export const setToken = (token, remember = true) => {
  try {
    clearToken();
    (remember ? localStorage : sessionStorage).setItem('token', token);
  } catch {
    // Storage unavailable (private mode etc.) - login still works for this page load.
  }
};

export const clearToken = () => {
  try {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
  } catch {
    // ignore
  }
};

export const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });

// Expired/invalid token: any protected API call answering 401 sends the user
// back to login instead of leaving every page stuck on its own error state.
// Auth endpoints are excluded: a wrong password on login/change-password is
// also a 401 and must be shown inline, not treated as a session expiry.
const AUTH_PATHS = ['/api/auth/login', '/api/auth/forgot-password', '/api/auth/reset-password', '/api/auth/change-password', '/api/auth/verify'];
let interceptorInstalled = false;
export const installAuthInterceptor = () => {
  if (interceptorInstalled) return;
  interceptorInstalled = true;
  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const url = error?.config?.url || '';
      const isAuthCall = AUTH_PATHS.some((path) => url.includes(path));
      if (error?.response?.status === 401 && !isAuthCall && getToken()) {
        clearToken();
        if (window.location.pathname !== '/login') {
          window.location.assign('/login');
        }
      }
      return Promise.reject(error);
    },
  );
};
