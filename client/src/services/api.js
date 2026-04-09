import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api'
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  signup: (data) => API.post('/auth/signup', data),
  login: (data) => API.post('/auth/login', data),
  getProfile: () => API.get('/auth/profile')
};

export const courseAPI = {
  getCourses: () => API.get('/courses'),
  getEnrolledCourses: () => API.get('/courses/enrolled'),
  getCourse: (id) => API.get(`/courses/${id}`),
  createCourse: (data) => API.post('/courses', data),
  enrollCourse: (id) => API.post(`/courses/${id}/enroll`)
};

export const quizAPI = {
  getQuiz: (id) => API.get(`/quizzes/${id}`),
  submitQuiz: (id, data) => API.post(`/quizzes/${id}/submit`, data)
};

export const progressAPI = {
  getProgress: (courseId) => API.get(`/progress/${courseId}`),
  getUserPerformance: () => API.get('/progress/user-performance'),
  trackTime: (data) => API.post('/progress/track-time', data),
  markViewed: (data) => API.post('/progress/mark-viewed', data),
  updateProgress: (progressId, data) => API.put(`/progress/${progressId}`, data)
};

export const adaptiveAPI = {
  getRecommendations: (courseId) => API.get(`/adaptive/recommendations/${courseId}`),
  getLearningPath: (courseId) => API.get(`/adaptive/learning-path/${courseId}`)
};

export const adminAPI = {
  getStudents: () => API.get('/admin/students'),
  getStudentAnalytics: (studentId) => API.get(`/admin/student-analytics/${studentId}`)
};

export const chatbotAPI = {
  ask: (data) => API.post('/chatbot/ask', data),
  practice: (data) => API.post('/chatbot/practice', data),
  explain: (data) => API.post('/chatbot/explain', data),
  solve: (data) => API.post('/chatbot/solve', data),
  compare: (data) => API.post('/chatbot/compare', data)
};

export default API;
