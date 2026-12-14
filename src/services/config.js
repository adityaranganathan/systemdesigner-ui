import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || window.location.origin,
  timeout: 8000,
});

export const VITE_WS_URL = import.meta.env.VITE_WS_URL ||
  `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}`;
