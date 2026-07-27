import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Authorization': `Bearer ${token}`
  };
};

export const assignmentService = {
  /**
   * Fetch all assignments for a course code
   */
  async getAssignments(courseCode) {
    const response = await fetch(`${API_URL}/assignments/course/${courseCode}`, {
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json'
      }
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Create a new course assignment (Lecturer)
   */
  async createAssignment(data) {
    const response = await fetch(`${API_URL}/assignments`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    const resData = await handleResponse(response);
    return resData.data;
  },

  /**
   * Delete an assignment (Lecturer)
   */
  async deleteAssignment(id) {
    const response = await fetch(`${API_URL}/assignments/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const resData = await handleResponse(response);
    return resData.message;
  },

  /**
   * Student: Submit file for assignment
   */
  async submitAssignment(assignmentId, formData) {
    const response = await fetch(`${API_URL}/assignments/${assignmentId}/submit`, {
      method: 'POST',
      headers: getHeaders(),
      body: formData
    });
    const resData = await handleResponse(response);
    return resData.data;
  },

  /**
   * Student: Delete submission before deadline
   */
  async deleteSubmission(submissionId) {
    const response = await fetch(`${API_URL}/assignments/submissions/${submissionId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const resData = await handleResponse(response);
    return resData.message;
  },

  /**
   * Lecturer: List submissions for an assignment
   */
  async getSubmissions(assignmentId) {
    const response = await fetch(`${API_URL}/assignments/${assignmentId}/submissions`, {
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json'
      }
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Lecturer: Input grade and feedback for a submission
   */
  async gradeSubmission(submissionId, grade, feedback) {
    const response = await fetch(`${API_URL}/assignments/submissions/${submissionId}/grade`, {
      method: 'PUT',
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ grade, feedback })
    });
    const resData = await handleResponse(response);
    return resData.data;
  },

  /**
   * Get the download link for a student's submission file
   */
  getDownloadUrl(submissionId) {
    return `${API_URL}/assignments/submissions/download/${submissionId}`;
  }
};

export default assignmentService;
