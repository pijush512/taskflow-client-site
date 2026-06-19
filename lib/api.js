import axios from 'axios'

// Base URL for the Go backend
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

// Create an axios instance with default config
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — automatically attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage (set during login/signup)
    const token = localStorage.getItem('taskflow_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — if token is expired, redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale credentials and send to login
      localStorage.removeItem('taskflow_token')
      localStorage.removeItem('taskflow_user')
      window.location.href = '/auth/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth API ────────────────────────────────────────────────────
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login:  (data) => api.post('/auth/login', data),
}

// ─── Tasks API ───────────────────────────────────────────────────
export const tasksAPI = {
  // List tasks with optional filters, search, sort, pagination
  // params: { status, search, sort_by, order, page, limit }
  list: (params) => api.get('/tasks', { params }),

  // Get a single task by ID
  get: (id) => api.get(`/tasks/${id}`),

  // Create a new task
  create: (data) => api.post('/tasks', data),

  // Partially update a task (only send changed fields)
  update: (id, data) => api.patch(`/tasks/${id}`, data),

  // Delete a task
  delete: (id) => api.delete(`/tasks/${id}`),

  // Get activity log for a task
  getActivity: (id) => api.get(`/tasks/${id}/activity`),
}

// ─── Auth helpers (localStorage) ─────────────────────────────────
export function saveAuth(token, user) {
  localStorage.setItem('taskflow_token', token)
  localStorage.setItem('taskflow_user', JSON.stringify(user))
}

export function getStoredUser() {
  try {
    const user = localStorage.getItem('taskflow_user')
    return user ? JSON.parse(user) : null
  } catch {
    return null
  }
}

export function clearAuth() {
  localStorage.removeItem('taskflow_token')
  localStorage.removeItem('taskflow_user')
}

export function isLoggedIn() {
  return !!localStorage.getItem('taskflow_token')
}

export default api
