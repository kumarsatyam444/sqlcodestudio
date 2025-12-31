import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const client = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Error interceptor
client.interceptors.response.use(
  response => response,
  error => {
    const message = error.response?.data?.error || error.message || 'An error occurred';
    return Promise.reject({
      status: error.response?.status,
      message: message,
      data: error.response?.data
    });
  }
);

export const assignmentAPI = {
  getAll: () => client.get('/assignments'),
  getById: (id) => client.get(`/assignments/${id}`)
};

export const queryAPI = {
  execute: (query, assignmentId) =>
    client.post('/queries/execute', { query, assignmentId }),
  getAttempts: (assignmentId) =>
    client.get(`/queries/attempts/${assignmentId}`)
};

export const hintAPI = {
  generate: (assignmentDescription, currentQuery) =>
    client.post('/hints/generate', { assignmentDescription, currentQuery })
};

export default client;
