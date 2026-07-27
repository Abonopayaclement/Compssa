import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const courseRepService = {
  /**
   * Get courses assigned to Course Rep
   */
  async getMyCourses() {
    const response = await fetch(`${API_URL}/course-rep/courses`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Get students list with optional filters
   */
  async getStudents(filters = {}) {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.level) params.append('level', filters.level);
    if (filters.programme) params.append('programme', filters.programme);

    const response = await fetch(`${API_URL}/course-rep/students?${params.toString()}`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Get lecturers assigned to Course Rep's courses
   */
  async getLecturers() {
    const response = await fetch(`${API_URL}/course-rep/lecturers`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Get timetable details for assigned courses
   */
  async getTimetable() {
    const response = await fetch(`${API_URL}/course-rep/timetable`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Update the lecturer status for a timetable slot
   */
  async updateLecturerStatus(slotId, status) {
    const response = await fetch(`${API_URL}/course-rep/timetable/${slotId}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    const data = await handleResponse(response);
    return data.data;
  }
};
