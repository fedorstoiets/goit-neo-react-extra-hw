import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://connections-api.goit.global/',
  timeout: 15000,
});

export const authorized = (token, signal) => ({
  headers: { Authorization: `Bearer ${token}` },
  signal,
});

export function requestError(error, fallback) {
  const status = error?.response?.status;
  if (status === 401) return 'Your session is invalid or expired. Please log in again.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 429) return 'Too many requests. Please try again shortly.';
  if (!status && error?.code === 'ERR_NETWORK') return 'Network unavailable. Please try again.';
  return fallback;
}
