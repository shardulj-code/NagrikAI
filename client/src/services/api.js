import axios from 'axios';
import { getCurrentIdToken } from './firebase.js';

export const api = axios.create({
  baseURL: '/api',
  timeout: 45000,
});

api.interceptors.request.use(async (config) => {
  const token = await getCurrentIdToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    const devToken = sessionStorage.getItem('nagrik_dev_admin_token');
    if (devToken) {
      config.headers.Authorization = `Bearer ${devToken}`;
    }
  }
  return config;
});

export async function getHealth() {
  const { data } = await api.get('/health');
  return data;
}

export async function analyzeIssueImage(file, language = 'en') {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('language', language);
  const { data } = await api.post('/ai/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function generateMultilingualComplaint(payload) {
  const { data } = await api.post('/ai/complaint', payload);
  return data;
}

export async function createReport(payload) {
  const { data } = await api.post('/reports', payload);
  return data;
}

export async function listReports(params = {}) {
  const { data } = await api.get('/reports', { params });
  return data;
}

export async function getReport(id) {
  const { data } = await api.get(`/reports/${encodeURIComponent(id)}`);
  return data;
}

export async function confirmReport(id, note = '') {
  const { data } = await api.post(`/reports/${encodeURIComponent(id)}/confirm`, { note });
  return data;
}

export async function getStats(params = {}) {
  const { data } = await api.get('/stats', { params });
  return data;
}

export async function adminGetMe() {
  const { data } = await api.get('/admin/me');
  return data;
}

export async function adminUpdateReport(id, payload) {
  const { data } = await api.patch(`/admin/reports/${encodeURIComponent(id)}`, payload);
  return data;
}
