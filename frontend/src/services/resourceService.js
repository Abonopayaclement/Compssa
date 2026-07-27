import { handleResponse } from '../utils/apiHelper';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('compssa_token') || sessionStorage.getItem('compssa_token');
  return {
    'Authorization': `Bearer ${token}`
  };
};

export const resourceService = {
  /**
   * Fetch resources with filter criteria
   * @param {string} courseCode 
   * @param {string} category 
   * @param {string} search 
   * @returns {Promise<Array>}
   */
  async getResources(courseCode = '', category = '', search = '') {
    let url = `${API_URL}/resources`;
    const params = [];
    if (courseCode) params.push(`courseCode=${courseCode}`);
    if (category) params.push(`category=${category}`);
    if (search) params.push(`search=${search}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    const response = await fetch(url, {
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json'
      }
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Upload a resource (Admin, HOD, and Lecturers)
   * @param {FormData} formData - Multipart form containing title, category, courseCode, file
   * @returns {Promise<Object>} Uploaded file metadata
   */
  async uploadResource(formData) {
    const response = await fetch(`${API_URL}/resources/upload`, {
      method: 'POST',
      headers: getHeaders(), // Multer boundary is generated automatically
      body: formData
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Update a learning resource details or replace physical file (Admin, HOD, and Lecturers)
   * @param {number} id
   * @param {FormData} formData
   * @returns {Promise<Object>} Updated resource metadata
   */
  async updateResource(id, formData) {
    const response = await fetch(`${API_URL}/resources/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: formData
    });
    const data = await handleResponse(response);
    return data.data;
  },

  /**
   * Delete a learning resource
   * @param {number} id 
   * @returns {Promise<string>} Success message
   */
  async deleteResource(id) {
    const response = await fetch(`${API_URL}/resources/${id}`, {
      method: 'DELETE',
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/json'
      }
    });
    const data = await handleResponse(response);
    return data.message;
  },

  /**
   * Get the download link for a resource
   * @param {number} id 
   * @returns {string} Link URL
   */
  getDownloadUrl(id) {
    return `${API_URL}/resources/download/${id}`;
  }
};

export default resourceService;
