import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Request interceptor to add token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const goalAPI = {
  getAll: () => API.get('/goals'),
  getById: (id) => API.get(`/goals/${id}`),
  create: (goalData) => API.post('/goals', goalData),
  update: (id, goalData) => API.put(`/goals/${id}`, goalData),
  delete: (id) => API.delete(`/goals/${id}`),
  toggleMilestone: (goalId, milestoneId) => 
    API.put(`/goals/${goalId}/milestones/${milestoneId}/toggle`),
  addMilestone: (goalId, milestoneData) => 
    API.post(`/goals/${goalId}/milestones`, milestoneData),
  getPublicGoals: () => API.get('/goals/public/explore'),
};

export const authAPI = {
  login: (credentials) => API.post('/auth/login', credentials),
  register: (userData) => API.post('/auth/register', userData),
  getCurrentUser: () => API.get('/auth/me'),
};

export const userAPI = {
  getProfile: () => API.get('/users/profile'),
  updateProfile: (profileData) => API.put('/users/profile', profileData),
  updateStreak: () => API.put('/users/streak/update'),
  getBadges: () => API.get('/users/badges'),
  searchUsers: (query) => API.get(`/users/search?query=${query}`),
};

export default API;