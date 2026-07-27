import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const timetableService = {
  /**
   * Fetch all timetable slots
   * @returns {Promise<Array>}
   */
  async getTimetable() {
    const response = await fetch(`${API_URL}/timetable`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Update a slot (Admin only)
   * @param {number} id 
   * @param {Object} slotData 
   * @returns {Promise<Object>} Updated slot
   */
  async updateTimetableSlot(id, slotData) {
    const response = await fetch(`${API_URL}/timetable/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(slotData)
    });
    const data = await handleResponse(response);
    return data.data;
  }
};

export default timetableService;
