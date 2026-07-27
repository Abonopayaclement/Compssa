import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const authService = {
  /**
   * Log in user with credentials
   * @param {string} email 
   * @param {string} password 
   * @param {boolean} rememberMe 
   */
  async login(email, password, rememberMe) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, rememberMe }),
    });

    const data = await handleResponse(response);

    return data;
  },

  /**
   * Fetch current user profile
   * @param {string} token 
   */
  async getProfile(token) {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await handleResponse(response);

    return data.user;
  },

  /**
   * Request password reset link (placeholder)
   * @param {string} email 
   */
  async requestPasswordReset(email) {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await handleResponse(response);

    return data.message;
  },

  /**
   * Register a new user publicly (Student, Lecturer, Course Representative)
   * @param {Object} userData 
   */
  async register(userData) {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const data = await handleResponse(response);
    return data;
  },

  /**
   * Upload profile photo
   * @param {File} file 
   * @param {string} token 
   */
  async uploadProfilePhoto(file, token) {
    const formData = new FormData();
    formData.append('photo', file);

    const response = await fetch(`${API_URL}/auth/profile-photo`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const data = await handleResponse(response);
    return data;
  },

  /**
   * Update profile details
   * @param {Object} updatedFields 
   * @param {string} token 
   */
  async updateProfile(updatedFields, token) {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updatedFields)
    });

    const data = await handleResponse(response);
    return data;
  }
};

