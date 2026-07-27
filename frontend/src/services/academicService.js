import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const academicService = {
  /**
   * Fetch academic overview for a student
   * @param {string} studentId 
   * @returns {Promise<Object>} Academic report card details
   */
  async getStudentAcademics(studentId) {
    const response = await fetch(`${API_URL}/academics/student/${studentId}`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Fetch courses assigned to the logged-in lecturer
   * @returns {Promise<Array>}
   */
  async getLecturerCourses() {
    const response = await fetch(`${API_URL}/academics/lecturer/courses`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Fetch students roster with marks for a course
   * @param {string} courseCode 
   * @returns {Promise<Array>}
   */
  async getCourseStudents(courseCode) {
    const response = await fetch(`${API_URL}/academics/lecturer/courses/${courseCode}/students`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Upload or edit marks (CA + Exam score)
   * @param {Object} scoresData 
   * @returns {Promise<Object>} Updated score record
   */
  async updateStudentScores(scoresData) {
    const response = await fetch(`${API_URL}/academics/scores`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(scoresData)
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Fetch courses available for registration
   * @returns {Promise<Array>}
   */
  async getAvailableCourses() {
    const response = await fetch(`${API_URL}/academics/courses/available`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Register selected courses
   * @param {Array} courseCodes 
   * @returns {Promise<Object>}
   */
  async registerCourses(courseCodes) {
    const response = await fetch(`${API_URL}/academics/courses/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ courseCodes })
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Fetch student's registered courses
   * @returns {Promise<Array>}
   */
  async getRegisteredCourses() {
    const response = await fetch(`${API_URL}/academics/courses/registered`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Register a full semester (curriculum courses)
   * @param {string} semesterName 
   * @returns {Promise<Object>}
   */
  async registerSemester(semesterName) {
    const response = await fetch(`${API_URL}/academics/semester/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ semesterName })
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Fetch lecturer dashboard stats
   * @returns {Promise<Object>}
   */
  async getLecturerDashboardStats() {
    const response = await fetch(`${API_URL}/academics/lecturer/stats`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Fetch student dashboard stats
   * @returns {Promise<Object>}
   */
  async getStudentDashboardStats() {
    const response = await fetch(`${API_URL}/academics/student/stats`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Get public active system settings (activeSemester)
   */
  async getSystemSettings() {
    const response = await fetch(`${API_URL}/academics/settings`, {
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  }
};

export default academicService;
