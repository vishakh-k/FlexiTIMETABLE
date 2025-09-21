import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = {
  // Auth endpoints
  login: (username, password) => {
    return axios.post(`${API_URL}/auth/login`, { username, password });
  },
  
  signup: (username, password, role) => {
    return axios.post(`${API_URL}/auth/signup`, { username, password, role });
  },
  
  // Course endpoints
  getCourses: () => {
    return axios.get(`${API_URL}/courses`);
  },
  
  // Faculty endpoints
  getFaculty: () => {
    return axios.get(`${API_URL}/faculty`);
  },
  
  // Schedule endpoints
  getSchedule: () => {
    return axios.get(`${API_URL}/schedule`);
  },
  
  generateSchedule: () => {
    return axios.post(`${API_URL}/schedule/generate`);
  }
};

export default api;