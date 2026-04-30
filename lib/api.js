import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT on every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login:    (data) => api.post('/api/auth/login', data),
  me:       ()     => api.get('/api/auth/me'),
};

// ─── Jobs ─────────────────────────────────────────────────────────────────────
export const jobsAPI = {
  list:   (params) => api.get('/api/jobs', { params }),
  get:    (id)     => api.get(`/api/jobs/${id}`),
  create: (data)   => api.post('/api/jobs', data),
};

// ─── Applications ─────────────────────────────────────────────────────────────
export const applicationsAPI = {
  apply:    (jobId, formData) =>
    api.post(`/api/applications/${jobId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  myApps:   ()     => api.get('/api/applications/my'),
  getScore: (appId) => api.get(`/api/applications/${appId}/score`),
};
