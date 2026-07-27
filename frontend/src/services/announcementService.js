import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const announcementService = {
  /**
   * Fetch announcements based on user role audience
   * @returns {Promise<Array>} List of announcements
   */
  async getAnnouncements() {
    const response = await fetch(`${API_URL}/announcements`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Create an announcement
   * @param {Object} payload 
   * @returns {Promise<Object>} Created announcement
   */
  async createAnnouncement(payload) {
    const response = await fetch(`${API_URL}/announcements`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Delete an announcement
   * @param {number} id 
   * @returns {Promise<string>} Success message
   */
  async deleteAnnouncement(id) {
    const response = await fetch(`${API_URL}/announcements/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.message;
  }
};

export default announcementService;
