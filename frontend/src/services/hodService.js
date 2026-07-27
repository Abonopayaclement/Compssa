import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const hodService = {
  /**
   * Get HOD dashboard overview metrics
   */
  async getStats() {
    const response = await fetch(`${API_URL}/hod/stats`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Get faculty staff list and workloads
   */
  async getFaculty() {
    const response = await fetch(`${API_URL}/hod/lecturers`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Allocate a course to a lecturer
   */
  async allocateCourse(lecturerId, courseCode) {
    const response = await fetch(`${API_URL}/hod/allocate`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ lecturerId, courseCode })
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Get curriculum courses
   */
  async getCurriculum() {
    const response = await fetch(`${API_URL}/hod/courses`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Create a new course in the curriculum
   */
  async createCourse(courseData) {
    const response = await fetch(`${API_URL}/hod/courses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(courseData)
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Get student cohort records
   */
  async getCohorts(level = '') {
    const params = level ? `?level=${level}` : '';
    const response = await fetch(`${API_URL}/hod/students${params}`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Get academic performance monitoring stats
   */
  async getAcademicMonitoring() {
    const response = await fetch(`${API_URL}/hod/academic`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Get timetable conflicts and schedule requests
   */
  async getTimetableAudits() {
    const response = await fetch(`${API_URL}/hod/timetable`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Approve a rescheduled class timetable request
   */
  async approveTimetableUpdate(rescheduleId) {
    const response = await fetch(`${API_URL}/hod/timetable/approve`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ rescheduleId })
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Get all departmental announcements
   */
  async getAnnouncements() {
    const response = await fetch(`${API_URL}/hod/announcements`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Create a new announcement
   */
  async createAnnouncement(annData) {
    const response = await fetch(`${API_URL}/hod/announcements`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(annData)
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Toggle pin status of an announcement
   */
  async togglePinAnnouncement(id) {
    const response = await fetch(`${API_URL}/hod/announcements/${id}/pin`, {
      method: 'PUT',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Delete an announcement
   */
  async deleteAnnouncement(id) {
    const response = await fetch(`${API_URL}/hod/announcements/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Create a new timetable slot
   */
  async createTimetableSlot(slotData) {
    const response = await fetch(`${API_URL}/timetable`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(slotData)
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Update an existing timetable slot
   */
  async updateTimetableSlot(id, slotData) {
    const response = await fetch(`${API_URL}/timetable/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(slotData)
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Delete a timetable slot
   */
  async deleteTimetableSlot(id) {
    const response = await fetch(`${API_URL}/timetable/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Get all student course registrations grouped by course
   */
  async getCourseRegistrations() {
    const response = await fetch(`${API_URL}/hod/course-registrations`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Update student or lecturer user account status (Approve, Suspend, Reactivate)
   */
  async updateUserStatus(userId, status) {
    const response = await fetch(`${API_URL}/hod/users/${userId}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Remove a user account completely
   */
  async deleteUserAccount(userId) {
    const response = await fetch(`${API_URL}/hod/users/${userId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Get HOD system settings
   */
  async getSettings() {
    const response = await fetch(`${API_URL}/hod/settings`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Update HOD system settings
   */
  async updateSettings(settingsData) {
    const response = await fetch(`${API_URL}/hod/settings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(settingsData)
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Get all specialization groups
   */
  async getSpecializations() {
    const response = await fetch(`${API_URL}/hod/specializations`, {
      method: 'GET',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Create a new specialization group
   */
  async createSpecialization(name, description) {
    const response = await fetch(`${API_URL}/hod/specializations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, description })
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Delete a specialization group
   */
  async deleteSpecialization(id) {
    const response = await fetch(`${API_URL}/hod/specializations/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await handleResponse(response);
    return data;
  },

  /**
   * Update a lecturer's specialization profile (rank, specialization, office, etc.)
   */
  async updateLecturerProfile(lecturerId, profileData) {
    const response = await fetch(`${API_URL}/hod/lecturers/${lecturerId}/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(profileData)
    });
    const data = await handleResponse(response);
    return data;
  }
};
